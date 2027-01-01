# Copyright (c) 2027, Instalasi Rawat Jalan and contributors
# For license information, please see license.txt

import datetime
import os

import frappe
from frappe import _
from frappe.model.document import Document
from frappe.utils import add_to_date, get_datetime, getdate, now_datetime

SLA_JAM = 2
BERKAS_LENGKAP = "Lengkap"
TINDAKAN_LENGKAP = "Sudah"
BELUM_DIPERIKSA = "Belum Diperiksa"

ALIAS_KOLOM = {
	"NO ANTRIAN": "no_antrian",
	"NO RM": "no_rm",
	"NOMOR RM": "no_rm",
	"NAMA PASIEN": "nama_pasien",
	"DOKTER": "dokter",
	"WAKTU DAFTAR": "waktu_daftar",
	"WAKTU DILAYANI": "waktu_dilayani",
}
KOLOM_WAJIB = ("no_rm", "nama_pasien", "dokter", "waktu_daftar")


def hitung_kekurangan(kelengkapan_berkas, tindakan_keperawatan):
	kurang = []
	if kelengkapan_berkas != BERKAS_LENGKAP:
		kurang.append("Berkas")
	if tindakan_keperawatan != TINDAKAN_LENGKAP:
		kurang.append("Tindakan")
	return kurang


def baris_lengkap(kelengkapan_berkas, tindakan_keperawatan):
	return kelengkapan_berkas == BERKAS_LENGKAP and tindakan_keperawatan == TINDAKAN_LENGKAP


class LaporanPekerjaan(Document):
	def validate(self):
		self.isi_nama_dokter()
		self.cek_satu_dokter()
		self.hitung_status()

	def isi_nama_dokter(self):
		if self.dokter:
			self.nama_dokter = frappe.db.get_value("Employee", self.dokter, "employee_name")

	def cek_satu_dokter(self):
		if not (self.dokter and self.tanggal_pelayanan):
			return
		filters = {"dokter": self.dokter, "tanggal_pelayanan": self.tanggal_pelayanan}
		if not self.is_new():
			filters["name"] = ["!=", self.name]
		ganda = frappe.db.get_value("Laporan Pekerjaan", filters, "name")
		if ganda:
			frappe.throw(
				_("Dokter {0} pada tanggal {1} sudah memiliki Laporan Pekerjaan ({2}). Satu dokter satu dokumen.").format(
					self.nama_dokter or self.dokter,
					frappe.utils.formatdate(self.tanggal_pelayanan),
					ganda,
				),
				title=_("Laporan ganda"),
			)

	def hitung_status(self):
		sekarang = now_datetime()
		self.batas_sla = (
			add_to_date(self.waktu_selesai_praktik, hours=SLA_JAM) if self.waktu_selesai_praktik else None
		)

		lama = {}
		if not self.is_new():
			for baris in frappe.db.get_all(
				"Laporan Pekerjaan Pasien",
				filters={"parent": self.name, "parenttype": self.doctype},
				fields=[
					"name",
					"kelengkapan_berkas",
					"tindakan_keperawatan",
					"diisi_oleh",
					"waktu_selesai",
				],
			):
				lama[baris.name] = baris

		for baris in self.pasien or []:
			self._hitung_baris(baris, lama.get(baris.name), sekarang)

		self._hitung_induk(sekarang)

	def _hitung_baris(self, baris, lama, sekarang):
		berkas = (baris.kelengkapan_berkas or BELUM_DIPERIKSA).strip()
		tindakan = (baris.tindakan_keperawatan or BELUM_DIPERIKSA).strip()
		baris.kelengkapan_berkas = berkas
		baris.tindakan_keperawatan = tindakan
		baris.no_rm = _teks(baris.no_rm)
		baris.no_antrian = _teks(baris.no_antrian)

		kurang = hitung_kekurangan(berkas, tindakan)
		baris.kekurangan = ", ".join(kurang)
		if not kurang:
			baris.status = "Selesai"
		elif any(x != BELUM_DIPERIKSA for x in (berkas, tindakan)):
			baris.status = "Dalam Proses"
		else:
			baris.status = "Belum Dikerjakan"

		berubah = (
			lama is None
			or (lama.kelengkapan_berkas or BELUM_DIPERIKSA) != berkas
			or (lama.tindakan_keperawatan or BELUM_DIPERIKSA) != tindakan
		)
		if not kurang:
			if lama and not berubah and lama.waktu_selesai:
				baris.waktu_selesai = lama.waktu_selesai
				baris.diisi_oleh = lama.diisi_oleh or frappe.session.user
			else:
				baris.waktu_selesai = sekarang
				baris.diisi_oleh = frappe.session.user
		elif any(x != BELUM_DIPERIKSA for x in (berkas, tindakan)):
			baris.waktu_selesai = None
			baris.diisi_oleh = frappe.session.user
		else:
			baris.waktu_selesai = None
			baris.diisi_oleh = lama.diisi_oleh if lama else None

	def _hitung_induk(self, sekarang):
		baris = self.pasien or []
		semua_selesai = bool(baris) and all(
			baris_lengkap(b.kelengkapan_berkas, b.tindakan_keperawatan) for b in baris
		)
		ada_progres = any(
			(b.kelengkapan_berkas or BELUM_DIPERIKSA) != BELUM_DIPERIKSA
			or (b.tindakan_keperawatan or BELUM_DIPERIKSA) != BELUM_DIPERIKSA
			for b in baris
		)

		if self.status_verifikasi == "Dikembalikan":
			self.status_pekerjaan = "Perlu Perbaikan"
		elif semua_selesai:
			self.status_pekerjaan = "Selesai"
		elif ada_progres:
			self.status_pekerjaan = "Dalam Proses"
		else:
			self.status_pekerjaan = "Belum Dikerjakan"

		if semua_selesai and self.status_verifikasi != "Dikembalikan":
			waktu = [get_datetime(b.waktu_selesai) for b in baris if b.waktu_selesai]
			self.waktu_selesai_pekerjaan = max(waktu) if waktu else (self.waktu_selesai_pekerjaan or sekarang)
		else:
			self.waktu_selesai_pekerjaan = None

		if not self.batas_sla:
			self.status_sla = "Belum Dimulai"
		elif self.waktu_selesai_pekerjaan:
			self.status_sla = (
				"Dalam SLA"
				if get_datetime(self.waktu_selesai_pekerjaan) <= get_datetime(self.batas_sla)
				else "Melewati SLA"
			)
		elif sekarang > get_datetime(self.batas_sla):
			self.status_sla = "Melewati SLA"
		else:
			self.status_sla = "Dalam SLA"


@frappe.whitelist()
def impor_excel(file_url=None, file_name=None, name=None):
	if not file_url and not file_name:
		frappe.throw(_("Berkas Excel belum diunggah."))

	berkas = _ambil_berkas(file_url=file_url, file_name=file_name)
	berkas.check_permission("read")

	baris_excel = _baca_baris_excel(berkas)
	kolom, mulai = cari_header(baris_excel)
	if not kolom:
		frappe.throw(
			_("Kolom wajib tidak ditemukan pada baris header: No RM, Nama Pasien, Dokter, Waktu Daftar.")
		)

	rincian = {
		"ringkasan_tanpa_rm": 0,
		"tanpa_waktu_daftar": 0,
		"beda_dokter": 0,
		"beda_tanggal": 0,
		"ganda": 0,
	}
	data = []
	for i in range(mulai, len(baris_excel)):
		baris = baris_excel[i]
		if _baris_kosong(baris):
			continue
		no_rm = _teks(_sel(baris, kolom.get("no_rm")))
		if not no_rm:
			rincian["ringkasan_tanpa_rm"] += 1
			continue
		waktu_daftar = _ke_datetime(_sel(baris, kolom.get("waktu_daftar")))
		if not waktu_daftar:
			rincian["tanpa_waktu_daftar"] += 1
			continue
		data.append(
			{
				"no_antrian": _teks(_sel(baris, kolom.get("no_antrian"))),
				"no_rm": no_rm,
				"nama_pasien": _teks(_sel(baris, kolom.get("nama_pasien"))),
				"dokter": _teks(_sel(baris, kolom.get("dokter"))),
				"waktu_daftar": waktu_daftar,
				"waktu_dilayani": _ke_datetime(_sel(baris, kolom.get("waktu_dilayani"))),
			}
		)

	if not data:
		frappe.throw(_("Tidak ada baris data pasien yang bisa dibaca dari Excel."))

	pertama = data[0]
	nama_dokter_excel = pertama["dokter"]
	if not nama_dokter_excel:
		frappe.throw(
			_("Kolom Dokter pada baris pertama data kosong. Dokter diambil dari baris pertama Excel.")
		)
	tanggal = getdate(pertama["waktu_daftar"])

	emp = cari_employee_dokter(nama_dokter_excel)
	if not emp:
		frappe.throw(
			_("Dokter pada baris pertama Excel ({0}) tidak ditemukan pada data Employee.").format(
				nama_dokter_excel
			),
			title=_("Dokter tidak ditemukan"),
		)

	dipilih = []
	for baris in data:
		if not dokter_sama(baris["dokter"], nama_dokter_excel):
			rincian["beda_dokter"] += 1
			continue
		if getdate(baris["waktu_daftar"]) != tanggal:
			rincian["beda_tanggal"] += 1
			continue
		dipilih.append(baris)

	if not dipilih:
		frappe.throw(
			_("Tidak ada baris pasien untuk dokter {0} pada tanggal {1}.").format(
				nama_dokter_excel, str(tanggal)
			)
		)

	if name and frappe.db.exists("Laporan Pekerjaan", name):
		doc = frappe.get_doc("Laporan Pekerjaan", name)
		doc.check_permission("write")
		doc.dokter = emp.name
		doc.tanggal_pelayanan = tanggal
	else:
		doc_name = frappe.db.get_value(
			"Laporan Pekerjaan", {"dokter": emp.name, "tanggal_pelayanan": tanggal}, "name"
		)
		if doc_name:
			doc = frappe.get_doc("Laporan Pekerjaan", doc_name)
			doc.check_permission("write")
		else:
			doc = frappe.new_doc("Laporan Pekerjaan")
			doc.dokter = emp.name
			doc.tanggal_pelayanan = tanggal

	sudah = set()
	for baris in doc.get("pasien") or []:
		sudah.add(_kunci_baris(baris.no_rm, baris.no_antrian))

	masuk = 0
	for baris in dipilih:
		kunci = _kunci_baris(baris["no_rm"], baris["no_antrian"])
		if kunci in sudah:
			rincian["ganda"] += 1
			continue
		sudah.add(kunci)
		doc.append("pasien", baris)
		masuk += 1

	if not masuk and not rincian["ganda"]:
		frappe.throw(_("Tidak ada baris pasien baru yang bisa diimpor dari Excel."))

	doc.waktu_import = now_datetime()
	if doc.is_new():
		doc.insert()
	else:
		doc.save()

	frappe.delete_doc("File", berkas.name, ignore_permissions=True)

	return {
		"name": doc.name,
		"dokter": doc.nama_dokter or emp.employee_name or doc.dokter,
		"tanggal": str(tanggal),
		"masuk": masuk,
		"dilewati": len(data) - masuk,
		"rincian": rincian,
		"berkas_dihapus": 1,
	}


def _ambil_berkas(file_url=None, file_name=None):
	if file_name and frappe.db.exists("File", file_name):
		return frappe.get_doc("File", file_name)
	if file_url:
		nama = frappe.db.get_value("File", {"file_url": file_url}, "name")
		if nama:
			return frappe.get_doc("File", nama)
	frappe.throw(_("Berkas Excel unggahan tidak ditemukan."))


def _baca_baris_excel(berkas):
	if not (berkas.file_name or "").lower().endswith(".xlsx"):
		frappe.throw(_("Format berkas harus Excel (.xlsx)."))
	path = berkas.get_full_path()
	if not path or not os.path.exists(path):
		frappe.throw(_("Berkas Excel tidak ditemukan di server."))
	try:
		from openpyxl import load_workbook

		wb = load_workbook(path, data_only=True, read_only=True)
		hasil = [list(baris) for baris in wb.active.iter_rows(values_only=True)]
		wb.close()
	except Exception as exc:
		frappe.throw(_("Berkas Excel tidak dapat dibaca: {0}").format(str(exc)))
	return hasil


def cari_header(baris_excel):
	for i, baris in enumerate(baris_excel[:40]):
		peta = {}
		for j, sel in enumerate(baris):
			judul = _judul_normal(sel)
			if judul in ALIAS_KOLOM and ALIAS_KOLOM[judul] not in peta:
				peta[ALIAS_KOLOM[judul]] = j
		if all(k in peta for k in KOLOM_WAJIB):
			return peta, i + 1
	return None, 0


def cari_employee_dokter(nama_excel):
	employees = frappe.get_all(
		"Employee",
		filters={"status": "Active"},
		fields=["name", "employee_name", "designation"],
		order_by="employee_name asc",
	)
	target = (nama_excel or "").strip().lower()
	for e in employees:
		if (e.employee_name or "").strip().lower() == target:
			return e
	for hanya_dokter in (True, False):
		for e in employees:
			if hanya_dokter and "dokter" not in (e.designation or "").lower():
				continue
			if dokter_sama(nama_excel, e.employee_name):
				return e
	return None


def dokter_sama(teks_excel, nama_dokter):
	teks_excel = str(teks_excel or "").strip()
	nama_dokter = str(nama_dokter or "").strip()
	if not teks_excel or not nama_dokter:
		return False
	if teks_excel.lower() == nama_dokter.lower():
		return True
	a = _token(teks_excel)
	b = _token(nama_dokter)
	if not a or not b:
		return False
	cocok_b = sum(1 for t in b if t in a) / len(b)
	cocok_a = sum(1 for t in a if t in b) / len(a)
	return max(cocok_b, cocok_a) >= 0.8


def _token(teks):
	bersih = str(teks or "").lower()
	for ch in ",.-()[]/'":
		bersih = bersih.replace(ch, " ")
	return [t for t in bersih.split() if len(t) > 2 and t not in ("dr", "drg", "sp", "subsp", "klin")]


def _judul_normal(nilai):
	teks = _teks(nilai).upper().replace(".", " ")
	return " ".join(teks.split())


def _baris_kosong(baris):
	return all(sel is None or str(sel).strip() == "" for sel in baris)


def _sel(baris, posisi):
	if posisi is None or posisi >= len(baris):
		return None
	return baris[posisi]


def _teks(nilai):
	if nilai is None:
		return ""
	if isinstance(nilai, float):
		return str(int(nilai)) if nilai.is_integer() else str(nilai).strip()
	if isinstance(nilai, datetime.datetime):
		return nilai.strftime("%Y-%m-%d %H:%M:%S")
	if isinstance(nilai, datetime.date):
		return nilai.strftime("%Y-%m-%d")
	return str(nilai).strip()


def _ke_datetime(nilai):
	if isinstance(nilai, datetime.datetime):
		return nilai
	if isinstance(nilai, datetime.date):
		return datetime.datetime.combine(nilai, datetime.time())
	teks = _teks(nilai)
	if not teks:
		return None
	teks = teks.replace("T", " ")
	for fmt in (
		"%Y-%m-%d %H:%M:%S",
		"%Y-%m-%d %H:%M",
		"%Y-%m-%d",
		"%d-%m-%Y %H:%M:%S",
		"%d-%m-%Y %H:%M",
		"%d-%m-%Y",
		"%d/%m/%Y %H:%M:%S",
		"%m/%d/%Y %H:%M:%S",
		"%d/%m/%Y",
		"%m/%d/%Y",
	):
		try:
			return datetime.datetime.strptime(teks, fmt)
		except ValueError:
			continue
	return None


def _kunci_baris(no_rm, no_antrian):
	return (str(no_rm or "").strip(), str(no_antrian or "").strip())
