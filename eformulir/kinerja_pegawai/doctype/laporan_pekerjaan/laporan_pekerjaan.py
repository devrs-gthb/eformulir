# Copyright (c) 2027, Instalasi Rawat Jalan and contributors
# For license information, please see license.txt

import datetime
import os
from urllib.parse import quote, unquote, urlsplit

import frappe
from frappe import _
from frappe.model.document import Document
from frappe.utils import add_to_date, get_datetime, get_files_path, getdate, now_datetime

SLA_JAM = 2
JEDA_PRAKTIK_JAM = 1
MENIT_PER_PASIEN = 6
ERM_LENGKAP = "Lengkap"
BILLING_LENGKAP = "Sudah"
BUKTI_LENGKAP = ("Ya", "Tidak Ada Tindakan")
BELUM_DIPERIKSA = "Belum Diperiksa"
GRUP_TINDAKAN_PERAWAT = "Tindakan Perawat"
GRUP_SERVICE = ("Services", "Service")

ALIAS_KOLOM = {
	"NO ANTRIAN": "no_antrian",
	"NO RM": "no_rm",
	"NOMOR RM": "no_rm",
	"NAMA PASIEN": "nama_pasien",
	"DOKTER": "dokter",
	"WAKTU DAFTAR": "waktu_daftar",
}
KOLOM_WAJIB = ("no_rm", "nama_pasien", "dokter", "waktu_daftar")


def grup_tindakan_perawat():
	grup = []
	if frappe.db.exists("Item Group", GRUP_TINDAKAN_PERAWAT):
		grup.append(GRUP_TINDAKAN_PERAWAT)
		grup.extend(frappe.db.get_descendants("Item Group", GRUP_TINDAKAN_PERAWAT) or [])
	return grup


def daftar_grup_tindakan_valid():
	return set(GRUP_SERVICE) | set(grup_tindakan_perawat())


def hitung_kekurangan(erm, billing, bukti_tindakan):
	kurang = []
	if erm != ERM_LENGKAP:
		kurang.append("ERM")
	if billing != BILLING_LENGKAP:
		kurang.append("Billing")
	if bukti_tindakan not in BUKTI_LENGKAP:
		kurang.append("Bukti Tindakan")
	return kurang


def baris_lengkap(erm, billing, bukti_tindakan):
	return not hitung_kekurangan(erm, billing, bukti_tindakan)


def estimasi_selesai_dokter(waktu_mulai_pelayanan, jumlah_pasien, waktu_daftar_terakhir=None):
	"""Estimasi selesai dokter.

	Acuan = jam daftar pasien pertama atau jam daftar pasien terakhir, mana yang lebih akhir
	(pasien bisa mendaftar pagi untuk terapi/pemeriksaan penunjang meskipun dokter praktik
	sore). Mulai praktik = acuan + 1 jam; selesai = mulai praktik + 6 menit per pasien.
	"""
	dasar = None
	if waktu_mulai_pelayanan:
		dasar = get_datetime(waktu_mulai_pelayanan)
	if waktu_daftar_terakhir:
		terakhir = get_datetime(waktu_daftar_terakhir)
		dasar = max(dasar, terakhir) if dasar else terakhir
	if not dasar:
		return None
	return add_to_date(
		dasar,
		hours=JEDA_PRAKTIK_JAM,
		minutes=MENIT_PER_PASIEN * int(jumlah_pasien or 0),
	)


def hitung_waktu_selesai_dokter(
	waktu_import, waktu_mulai_pelayanan, jumlah_pasien, waktu_daftar_terakhir=None
):
	"""Waktu selesai dokter dari waktu import Excel; jika upload terlambat, pakai estimasi."""
	perkiraan = estimasi_selesai_dokter(waktu_mulai_pelayanan, jumlah_pasien, waktu_daftar_terakhir)
	if not waktu_import:
		return perkiraan
	if not perkiraan:
		return get_datetime(waktu_import)
	return min(get_datetime(waktu_import), perkiraan)


def status_sla_dari(batas_sla, waktu_submit, docstatus, sekarang):
	"""Status SLA dihitung sampai dokumen di-submit, bukan saat checklist pasien selesai."""
	if not batas_sla:
		return "Belum Dimulai"
	acuang = get_datetime(waktu_submit) if docstatus == 1 and waktu_submit else sekarang
	return "Dalam SLA" if get_datetime(acuang) <= get_datetime(batas_sla) else "Melewati SLA"


class LaporanPekerjaan(Document):
	def onload(self):
		if self.docstatus != 2:
			self.status_sla = status_sla_dari(
				self.batas_sla, self.waktu_submit, self.docstatus, now_datetime()
			)

	def validate(self):
		self.isi_tanggal_pelayanan()
		self.cek_satu_dokter()
		self.hitung_status()
		self.isi_petugas()
		self.rapikan_logbook()

	def before_submit(self):
		self.cek_petugas_wajib()
		self.cek_checklist_wajib()

	def cek_checklist_wajib(self):
		belum = []
		for baris in self.pasien or []:
			kurang = hitung_kekurangan(
				(baris.erm or BELUM_DIPERIKSA).strip(),
				(baris.billing or BELUM_DIPERIKSA).strip(),
				(baris.bukti_tindakan or BELUM_DIPERIKSA).strip(),
			)
			if kurang:
				belum.append(
					_("Baris {0} ({1}): {2}").format(
						baris.idx, baris.nama_pasien or baris.no_rm or "-", ", ".join(kurang)
					)
				)
		if belum:
			frappe.throw(
				_(
					"ERM, Billing, dan Bukti Tindakan wajib diperiksa (bukan Belum Diperiksa) sebelum dokumen di-submit:<br>{0}"
				).format("<br>".join(belum)),
				title=_("Checklist pasien belum lengkap"),
			)

	def cek_petugas_wajib(self):
		rows = [b for b in (self.petugas or []) if (b.employee or "").strip()]
		if not rows:
			frappe.throw(
				_("Petugas wajib diisi minimal 1 orang sebelum dokumen di-submit."),
				title=_("Petugas belum diisi"),
			)
		for b in self.petugas or []:
			if not (b.employee or "").strip():
				frappe.throw(
					_("Baris petugas ke-{0} belum memilih pegawai.").format(b.idx),
					title=_("Petugas belum lengkap"),
				)

	def isi_tanggal_pelayanan(self):
		if self.waktu_mulai_pelayanan:
			self.tanggal_pelayanan = get_datetime(self.waktu_mulai_pelayanan).date()
		elif not self.tanggal_pelayanan and self.waktu_import:
			self.tanggal_pelayanan = get_datetime(self.waktu_import).date()

	def cek_satu_dokter(self):
		self.dokter = (self.dokter or "").strip()
		if not (self.dokter and self.tanggal_pelayanan):
			return
		filters = {
			"dokter": self.dokter,
			"tanggal_pelayanan": self.tanggal_pelayanan,
			"docstatus": ["!=", 2],
		}
		if not self.is_new():
			filters["name"] = ["!=", self.name]
		ganda = frappe.db.get_value("Laporan Pekerjaan", filters, "name")
		if ganda:
			frappe.throw(
				_("Dokter {0} pada tanggal {1} sudah memiliki Laporan Pekerjaan ({2}). Satu dokter satu dokumen.").format(
					self.dokter, frappe.utils.formatdate(self.tanggal_pelayanan), ganda
				),
				title=_("Laporan ganda"),
			)

	def hitung_status(self):
		sekarang = now_datetime()
		if self.docstatus == 1:
			if not self.waktu_submit:
				self.waktu_submit = sekarang
		elif self.docstatus == 0:
			self.waktu_submit = None
		self.waktu_selesai_praktik = hitung_waktu_selesai_dokter(
			self.waktu_import,
			self.waktu_mulai_pelayanan,
			len(self.pasien or []),
			self.waktu_daftar_terakhir,
		)
		self.batas_sla = (
			add_to_date(self.waktu_selesai_praktik, hours=SLA_JAM) if self.waktu_selesai_praktik else None
		)

		lama = {}
		if not self.is_new():
			for baris in frappe.db.get_all(
				"Laporan Pekerjaan Pasien",
				filters={"parent": self.name, "parenttype": self.doctype},
				fields=["name", "erm", "billing", "bukti_tindakan", "diisi_oleh", "waktu_selesai"],
			):
				lama[baris.name] = baris

		for baris in self.pasien or []:
			self._hitung_baris(baris, lama.get(baris.name), sekarang)

		self._hitung_induk(sekarang)

	def _hitung_baris(self, baris, lama, sekarang):
		erm = (baris.erm or BELUM_DIPERIKSA).strip()
		billing = (baris.billing or BELUM_DIPERIKSA).strip()
		bukti = (baris.bukti_tindakan or BELUM_DIPERIKSA).strip()
		baris.erm = erm
		baris.billing = billing
		baris.bukti_tindakan = bukti
		baris.no_rm = _teks(baris.no_rm)
		baris.no_antrian = _teks(baris.no_antrian)

		kurang = hitung_kekurangan(erm, billing, bukti)
		baris.kekurangan = ", ".join(kurang)
		if not kurang:
			baris.status = "Selesai"
		elif any(x != BELUM_DIPERIKSA for x in (erm, billing, bukti)):
			baris.status = "Dalam Proses"
		else:
			baris.status = "Belum Dikerjakan"

		berubah = lama is None or any(
			(getattr(lama, field) or BELUM_DIPERIKSA) != nilai
			for field, nilai in (("erm", erm), ("billing", billing), ("bukti_tindakan", bukti))
		)
		if not kurang:
			if lama and not berubah and lama.waktu_selesai:
				baris.waktu_selesai = lama.waktu_selesai
				baris.diisi_oleh = lama.diisi_oleh or frappe.session.user
			else:
				baris.waktu_selesai = sekarang
				baris.diisi_oleh = frappe.session.user
		elif any(x != BELUM_DIPERIKSA for x in (erm, billing, bukti)):
			baris.waktu_selesai = None
			baris.diisi_oleh = frappe.session.user
		else:
			baris.waktu_selesai = None
			baris.diisi_oleh = lama.diisi_oleh if lama else None

	def _hitung_induk(self, sekarang):
		baris = self.pasien or []
		semua_selesai = bool(baris) and all(
			baris_lengkap(b.erm, b.billing, b.bukti_tindakan) for b in baris
		)
		ada_progres = any(
			(b.erm or BELUM_DIPERIKSA) != BELUM_DIPERIKSA
			or (b.billing or BELUM_DIPERIKSA) != BELUM_DIPERIKSA
			or (b.bukti_tindakan or BELUM_DIPERIKSA) != BELUM_DIPERIKSA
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

		self.status_sla = status_sla_dari(
			self.batas_sla, self.waktu_submit, self.docstatus, sekarang
		)

	def isi_petugas(self):
		for baris in self.petugas or []:
			if baris.employee:
				baris.nama = frappe.db.get_value("Employee", baris.employee, "employee_name") or ""

	def rapikan_logbook(self):
		peta_rm = {}
		peta_nama = {}
		peta_petugas = {}
		daftar_petugas = []
		for petugas in self.petugas or []:
			nama_petugas = (petugas.nama or "").strip() or (petugas.employee or "").strip()
			if nama_petugas:
				daftar_petugas.append(nama_petugas)
				peta_petugas.setdefault(nama_petugas.lower(), nama_petugas)
		for pasien in self.pasien or []:
			no_rm = _teks(pasien.no_rm)
			nama = (pasien.nama_pasien or "").strip()
			if no_rm:
				peta_rm[no_rm] = nama
			if nama:
				peta_nama.setdefault(nama.lower(), (no_rm, nama))

		grup_tindakan = None
		for baris in self.logbook_tenaga_kesehatan or []:
			no_rm = _teks(baris.no_rm)
			nama = (baris.nama_pasien or "").strip()
			if not (no_rm or nama or baris.tindakan):
				continue
			if no_rm and no_rm in peta_rm:
				nama = peta_rm[no_rm]
			elif nama and nama.lower() in peta_nama:
				no_rm, nama = peta_nama[nama.lower()]
			elif no_rm or nama:
				frappe.throw(
					_("Pasien pada logbook ({0}) harus dipilih dari daftar pasien yang diimpor pada dokumen ini.").format(
						no_rm or nama
					)
				)
			else:
				frappe.throw(
					_("Baris logbook ke-{0} belum memilih No RM / Nama Pasien dari daftar pasien dokumen ini.").format(
						baris.idx
					)
				)
			baris.no_rm = no_rm
			baris.nama_pasien = nama
			petugas_logbook = (baris.petugas or "").strip()
			if not petugas_logbook and daftar_petugas:
				petugas_logbook = daftar_petugas[0]
			if petugas_logbook:
				if petugas_logbook.lower() not in peta_petugas:
					frappe.throw(
						_("Nama Petugas pada logbook ({0}) harus salah satu petugas pada dokumen ini.").format(
							petugas_logbook
						)
					)
				petugas_logbook = peta_petugas[petugas_logbook.lower()]
			baris.petugas = petugas_logbook
			if not baris.tindakan:
				continue
			info = frappe.db.get_value(
				"Item", baris.tindakan, ["item_name", "item_group"], as_dict=True
			)
			if not info:
				frappe.throw(_("Item tindakan {0} tidak ditemukan.").format(baris.tindakan))
			if grup_tindakan is None:
				grup_tindakan = daftar_grup_tindakan_valid()
			if (info.item_group or "") not in grup_tindakan:
				frappe.throw(
					_("Tindakan {0} harus berupa item Tindakan Perawat atau Services.").format(
						baris.tindakan
					)
				)
			baris.nama_tindakan = info.item_name or ""


@frappe.whitelist()
def query_item_tindakan(doctype, txt, searchfield, start, page_len, filters, as_dict=False, **kwargs):
	"""Cari item tindakan: hasil Tindakan Perawat ditampilkan lebih dulu, lalu item Service."""
	txt = (txt or "").strip()
	start = max(int(start or 0), 0)
	page_len = max(int(page_len or 10), 1)
	pola = f"%{txt}%"

	def ambil(grup, limit_start, limit_length):
		if not grup or limit_length <= 0:
			return []
		return frappe.get_list(
			"Item",
			filters={"disabled": 0, "item_group": ["in", list(grup)]},
			or_filters=[
				["Item", "name", "like", pola],
				["Item", "item_name", "like", pola],
			],
			fields=["name", "item_name", "item_group"],
			order_by="name asc",
			limit_start=limit_start,
			limit_page_length=limit_length,
		)

	grup_perawat = grup_tindakan_perawat()
	hasil = []
	if grup_perawat:
		perawat = ambil(grup_perawat, 0, start + page_len)
		if start < len(perawat):
			hasil.extend(perawat[start : start + page_len])
		offset_service = max(start - len(perawat), 0)
	else:
		offset_service = start
	sisa = page_len - len(hasil)
	if sisa > 0:
		hasil.extend(ambil(GRUP_SERVICE, offset_service, sisa))

	if as_dict:
		return hasil
	return [(baris.name, baris.item_name or "", baris.item_group or "") for baris in hasil]


@frappe.whitelist()
def impor_excel(file_url=None, file_name=None, name=None):
	if not file_url and not file_name:
		frappe.throw(_("Berkas Excel belum diunggah."))

	berkas = _ambil_berkas(file_url=file_url, file_name=file_name)
	berkas.check_permission("read")
	try:
		return _proses_impor_excel(berkas, name=name)
	except Exception:
		_hapus_berkas(berkas)
		raise


def _hapus_berkas(berkas):
	try:
		if berkas and frappe.db.exists("File", berkas.name):
			frappe.delete_doc("File", berkas.name, ignore_permissions=True)
		if berkas:
			berkas.delete_file_from_filesystem()
	except Exception:
		pass


def _proses_impor_excel(berkas, name=None):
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
	else:
		doc_name = frappe.db.get_value(
			"Laporan Pekerjaan",
			{"dokter": nama_dokter_excel, "tanggal_pelayanan": tanggal, "docstatus": ["!=", 2]},
			"name",
		)
		if doc_name:
			doc = frappe.get_doc("Laporan Pekerjaan", doc_name)
			doc.check_permission("write")
		else:
			doc = frappe.new_doc("Laporan Pekerjaan")
			doc.dokter = nama_dokter_excel
			doc.tanggal_pelayanan = tanggal

	sudah = set()
	for baris in doc.get("pasien") or []:
		sudah.add(_kunci_baris(baris.no_rm, baris.no_antrian))

	baru = []
	for baris in dipilih:
		kunci = _kunci_baris(baris["no_rm"], baris["no_antrian"])
		if kunci in sudah:
			rincian["ganda"] += 1
			continue
		sudah.add(kunci)
		baru.append(baris)

	if doc.docstatus == 2:
		frappe.throw(
			_(
				"Laporan Pekerjaan {0} sudah dibatalkan. Impor Excel dari Dasbor untuk membuat laporan baru."
			).format(doc.name)
		)

	if doc.docstatus == 1:
		if baru:
			frappe.throw(
				_(
					"Laporan Pekerjaan {0} sudah di-submit. Tidak bisa menambah {1} pasien baru ke dokumen yang sudah di-submit; batalkan (Cancel) dokumen bila perlu diperbaiki."
				).format(doc.name, len(baru))
			)
		_hapus_berkas(berkas)
		return {
			"name": doc.name,
			"dokter": doc.dokter,
			"tanggal": str(doc.tanggal_pelayanan or tanggal),
			"masuk": 0,
			"dilewati": len(data),
			"rincian": rincian,
			"berkas_dihapus": 1,
			"sudah_submit": 1,
		}

	if name:
		doc.dokter = nama_dokter_excel
		doc.tanggal_pelayanan = tanggal

	for baris in baru:
		doc.append(
			"pasien",
			{
				"no_antrian": baris["no_antrian"],
				"no_rm": baris["no_rm"],
				"nama_pasien": baris["nama_pasien"],
			},
		)
	masuk = len(baru)

	if not masuk and not rincian["ganda"]:
		frappe.throw(_("Tidak ada baris pasien baru yang bisa diimpor dari Excel."))

	doc.waktu_import = now_datetime()
	mulai_baru = get_datetime(pertama["waktu_daftar"])
	if not doc.waktu_mulai_pelayanan or mulai_baru < get_datetime(doc.waktu_mulai_pelayanan):
		doc.waktu_mulai_pelayanan = mulai_baru
	terakhir_baru = max(get_datetime(baris["waktu_daftar"]) for baris in dipilih)
	if not doc.waktu_daftar_terakhir or terakhir_baru > get_datetime(doc.waktu_daftar_terakhir):
		doc.waktu_daftar_terakhir = terakhir_baru
	if doc.is_new():
		doc.insert()
	else:
		doc.save()

	_hapus_berkas(berkas)

	return {
		"name": doc.name,
		"dokter": doc.dokter,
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
		url_mentah = file_url
		url_rapi = unquote(file_url)
		for kandidat in (url_mentah, url_rapi, quote(url_rapi, safe="/:")):
			nama = frappe.db.get_value("File", {"file_url": kandidat}, "name")
			if nama:
				return frappe.get_doc("File", nama)
	frappe.throw(_("Berkas Excel unggahan tidak ditemukan."))


def _path_berkas_excel(berkas):
	kandidat = []

	def tambah(path):
		if path and path not in kandidat:
			kandidat.append(path)

	try:
		path = berkas.get_full_path()
		tambah(path)
		tambah(unquote(path))
	except Exception:
		pass

	for url in {berkas.file_url or "", unquote(berkas.file_url or "")}:
		if not url:
			continue
		path = unquote(urlsplit(url).path if "://" in url else url)
		if "/private/files/" in path:
			tambah(get_files_path(*path.split("/private/files/", 1)[1].split("/"), is_private=1))
		elif "/files/" in path:
			tambah(get_files_path(*path.split("/files/", 1)[1].split("/")))
		elif not path.startswith("/"):
			tambah(get_files_path(path, is_private=berkas.is_private))

	for nama in (berkas.file_name, os.path.basename(unquote(berkas.file_url or ""))):
		if nama:
			tambah(get_files_path(nama, is_private=berkas.is_private))

	for path in kandidat:
		if path and os.path.exists(path):
			return path
	return None


def _baca_baris_excel(berkas):
	if not (berkas.file_name or "").lower().endswith(".xlsx"):
		frappe.throw(_("Format berkas harus Excel (.xlsx)."))
	path = _path_berkas_excel(berkas)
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
