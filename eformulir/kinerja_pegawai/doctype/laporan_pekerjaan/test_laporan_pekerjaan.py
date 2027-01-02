# Copyright (c) 2027, Instalasi Rawat Jalan and Contributors
# See license.txt

import datetime
from unittest.mock import patch

import frappe
from frappe.tests import UnitTestCase
from frappe.utils import add_to_date, get_datetime, now_datetime

from eformulir.kinerja_pegawai.doctype.laporan_pekerjaan.laporan_pekerjaan import (
	_ambil_berkas,
	_path_berkas_excel,
	cari_header,
	dokter_sama,
	estimasi_selesai_dokter,
	hitung_waktu_selesai_dokter,
	query_item_tindakan,
	status_sla_dari,
)
from eformulir.kinerja_pegawai.page.dasbor_kinerja_pegawai.dasbor_kinerja_pegawai import susun_dasbor
from eformulir.kinerja_pegawai.page.monitoring_pelaporan.monitoring_pelaporan import (
	DAFTAR_DESIGNATION,
	susun_monitoring,
)

GET_VALUE_ASLI = frappe.db.get_value


def get_value_palsu(doctype, filters=None, fieldname="name", *args, **kwargs):
	if doctype == "Item":
		if filters == "ITEM-001":
			return frappe._dict(item_name="Pasang Infus", item_group="Services")
		if filters == "ITEM-NURSING":
			return frappe._dict(item_name="Terapi Oksigen", item_group="Respirasi")
		if filters == "ITEM-NON-SERVICE":
			return frappe._dict(item_name="Konsultasi", item_group="All Item Groups")
		return None
	if doctype == "Employee":
		if filters == "EMP-001":
			return "Emp Satu"
		if filters == "EMP-002":
			return "Emp Dua"
		return None
	return GET_VALUE_ASLI(doctype, filters, fieldname, *args, **kwargs)


BARIS_LENGKAP = {
	"no_rm": "RM-001",
	"nama_pasien": "Pasien Uji",
	"erm": "Lengkap",
	"billing": "Sudah",
	"bukti_tindakan": "Ya",
}


class UnitTestLaporanPekerjaan(UnitTestCase):
	def _buat(self, baris=None, petugas=None, logbook=None, **kwargs):
		data = {
			"doctype": "Laporan Pekerjaan",
			"dokter": "dr. Uji",
			"waktu_import": add_to_date(now_datetime(), hours=-3),
		}
		data.update(kwargs)
		doc = frappe.get_doc(data)
		for b in baris or [{"no_rm": "RM-001", "nama_pasien": "Pasien Uji"}]:
			doc.append("pasien", b)
		for b in petugas or []:
			doc.append("petugas", b)
		for b in logbook or []:
			doc.append("logbook_tenaga_kesehatan", b)
		doc.validate()
		return doc

	def test_checklist_dan_sla(self):
		doc = self._buat()
		self.assertEqual(doc.batas_sla, add_to_date(doc.waktu_selesai_praktik, hours=2))
		self.assertEqual(doc.status_pekerjaan, "Belum Dikerjakan")
		self.assertEqual(doc.status_sla, "Melewati SLA")
		baris = doc.pasien[0]
		self.assertEqual(baris.kekurangan, "ERM, Billing, Bukti Tindakan")
		self.assertEqual(baris.status, "Belum Dikerjakan")
		self.assertFalse(baris.diisi_oleh)
		self.assertFalse(baris.waktu_selesai)

		baris.erm = "Lengkap"
		baris.billing = "Sudah"
		doc.validate()
		self.assertEqual(baris.kekurangan, "Bukti Tindakan")
		self.assertEqual(baris.status, "Dalam Proses")
		self.assertEqual(baris.diisi_oleh, frappe.session.user)
		self.assertEqual(doc.status_pekerjaan, "Dalam Proses")
		self.assertFalse(doc.waktu_selesai_pekerjaan)

		baris.bukti_tindakan = "Tidak Ada Tindakan"
		doc.validate()
		self.assertEqual(baris.kekurangan, "")
		self.assertEqual(baris.status, "Selesai")
		self.assertTrue(baris.waktu_selesai)
		self.assertEqual(doc.status_pekerjaan, "Selesai")
		self.assertTrue(doc.waktu_selesai_pekerjaan)
		self.assertEqual(doc.status_sla, "Melewati SLA")

	def test_selesai_dalam_sla(self):
		doc = self._buat(
			waktu_import=now_datetime(),
			baris=[
				{
					"no_rm": "RM-002",
					"nama_pasien": "Pasien Tepat Waktu",
					"erm": "Lengkap",
					"billing": "Sudah",
					"bukti_tindakan": "Ya",
				}
			],
		)
		self.assertEqual(doc.status_pekerjaan, "Selesai")
		self.assertEqual(doc.status_sla, "Dalam SLA")
		self.assertFalse(doc.waktu_submit)

		doc.docstatus = 1
		doc.validate()
		self.assertTrue(doc.waktu_submit)
		self.assertEqual(doc.status_sla, "Dalam SLA")

	def test_sla_dihitung_sampai_submit(self):
		batas = get_datetime("2027-01-01 10:00:00")
		self.assertEqual(
			status_sla_dari(batas, get_datetime("2027-01-01 09:30:00"), 1, get_datetime("2027-01-01 12:00:00")),
			"Dalam SLA",
		)
		self.assertEqual(
			status_sla_dari(batas, get_datetime("2027-01-01 10:30:00"), 1, get_datetime("2027-01-01 09:00:00")),
			"Melewati SLA",
		)
		self.assertEqual(
			status_sla_dari(batas, None, 0, get_datetime("2027-01-01 09:00:00")), "Dalam SLA"
		)
		self.assertEqual(
			status_sla_dari(batas, None, 0, get_datetime("2027-01-01 11:00:00")), "Melewati SLA"
		)
		self.assertEqual(
			status_sla_dari(None, None, 0, get_datetime("2027-01-01 11:00:00")), "Belum Dimulai"
		)

		doc = self._buat(
			waktu_import=now_datetime(),
			baris=[
				{
					"no_rm": "RM-004",
					"nama_pasien": "Pasien Draft Lengkap",
					"erm": "Lengkap",
					"billing": "Sudah",
					"bukti_tindakan": "Ya",
				}
			],
		)
		doc.docstatus = 1
		doc.waktu_submit = add_to_date(doc.batas_sla, minutes=10)
		doc.validate()
		self.assertEqual(doc.status_sla, "Melewati SLA")

	def test_submit_wajib_petugas(self):
		doc = self._buat(baris=[BARIS_LENGKAP])
		with self.assertRaises(frappe.ValidationError):
			doc.run_method("before_submit")
		doc = self._buat(baris=[BARIS_LENGKAP], petugas=[{"employee": "EMP-001"}])
		doc.run_method("before_submit")

	def test_submit_wajib_checklist_pasien(self):
		doc = self._buat(petugas=[{"employee": "EMP-001"}])
		with self.assertRaises(frappe.ValidationError) as ctx:
			doc.run_method("before_submit")
		pesan = str(ctx.exception)
		self.assertIn("ERM", pesan)
		self.assertIn("Billing", pesan)
		self.assertIn("Bukti Tindakan", pesan)
		self.assertIn("Pasien Uji", pesan)

		doc = self._buat(
			petugas=[{"employee": "EMP-001"}],
			baris=[
				{
					"no_rm": "RM-001",
					"nama_pasien": "Pasien Uji",
					"erm": "Lengkap",
					"billing": "Sudah",
					"bukti_tindakan": "Belum Diperiksa",
				}
			],
		)
		with self.assertRaises(frappe.ValidationError) as ctx:
			doc.run_method("before_submit")
		pesan = str(ctx.exception)
		self.assertIn("Baris 1 (Pasien Uji): Bukti Tindakan", pesan)
		self.assertNotIn("Pasien Uji): ERM", pesan)
		self.assertNotIn("Pasien Uji): Billing", pesan)

		doc = self._buat(baris=[BARIS_LENGKAP], petugas=[{"employee": "EMP-001"}])
		doc.run_method("before_submit")

	def test_sla_pengumpulan(self):
		mulai = get_datetime("2027-01-01 07:00:00")
		self.assertEqual(
			estimasi_selesai_dokter(mulai, 8), get_datetime("2027-01-01 08:48:00")
		)
		self.assertIsNone(estimasi_selesai_dokter(None, 8))

		import_cepat = get_datetime("2027-01-01 08:30:00")
		self.assertEqual(hitung_waktu_selesai_dokter(import_cepat, mulai, 8), import_cepat)

		import_terlambat = get_datetime("2027-01-01 10:00:00")
		self.assertEqual(
			hitung_waktu_selesai_dokter(import_terlambat, mulai, 8),
			get_datetime("2027-01-01 08:48:00"),
		)
		self.assertEqual(hitung_waktu_selesai_dokter(import_terlambat, None, 8), import_terlambat)

		# dokter praktik sore: pasien pertama mendaftar pagi untuk terapi, pasien terakhir 15.00
		terakhir = get_datetime("2027-01-01 15:00:00")
		self.assertEqual(
			estimasi_selesai_dokter(mulai, 8, terakhir), get_datetime("2027-01-01 16:48:00")
		)
		self.assertEqual(
			estimasi_selesai_dokter(mulai, 8, get_datetime("2027-01-01 07:30:00")),
			get_datetime("2027-01-01 09:18:00"),
		)
		self.assertEqual(
			hitung_waktu_selesai_dokter(import_terlambat, mulai, 8, terakhir),
			import_terlambat,
		)
		import_sore = get_datetime("2027-01-01 17:00:00")
		self.assertEqual(
			hitung_waktu_selesai_dokter(import_sore, mulai, 8, terakhir),
			get_datetime("2027-01-01 16:48:00"),
		)
		self.assertEqual(
			hitung_waktu_selesai_dokter(import_sore, mulai, 8, get_datetime("2027-01-01 14:00:00")),
			get_datetime("2027-01-01 15:48:00"),
		)

		baris = [{"no_rm": f"RM-{i:03d}", "nama_pasien": f"Pasien {i}"} for i in range(8)]

		doc_sore = self._buat(
			waktu_import=import_sore,
			waktu_mulai_pelayanan=mulai,
			waktu_daftar_terakhir=terakhir,
			baris=baris,
		)
		self.assertEqual(doc_sore.waktu_selesai_praktik, get_datetime("2027-01-01 16:48:00"))
		self.assertEqual(doc_sore.batas_sla, get_datetime("2027-01-01 18:48:00"))

		doc = self._buat(
			waktu_import=import_terlambat,
			waktu_mulai_pelayanan=mulai,
			baris=baris,
		)
		self.assertEqual(doc.waktu_selesai_praktik, get_datetime("2027-01-01 08:48:00"))
		self.assertEqual(doc.batas_sla, get_datetime("2027-01-01 10:48:00"))
		self.assertEqual(doc.tanggal_pelayanan, datetime.date(2027, 1, 1))

		doc.waktu_import = import_cepat
		doc.validate()
		self.assertEqual(doc.waktu_selesai_praktik, import_cepat)
		self.assertEqual(doc.batas_sla, add_to_date(import_cepat, hours=2))

	def test_verifikasi_dikembalikan(self):
		doc = self._buat(
			baris=[
				{
					"no_rm": "RM-003",
					"nama_pasien": "Pasien Dikembalikan",
					"erm": "Lengkap",
					"billing": "Sudah",
					"bukti_tindakan": "Ya",
				}
			]
		)
		self.assertEqual(doc.status_pekerjaan, "Selesai")

		doc.status_verifikasi = "Dikembalikan"
		doc.validate()
		self.assertEqual(doc.status_pekerjaan, "Perlu Perbaikan")
		self.assertFalse(doc.waktu_selesai_pekerjaan)

	def test_logbook_dan_petugas(self):
		with patch.object(frappe.db, "get_value", side_effect=get_value_palsu):
			doc = self._buat(
				baris=[
					{"no_rm": "RM-001", "nama_pasien": "Pasien Uji"},
					{"no_rm": "RM-002", "nama_pasien": "Pasien Dua"},
				],
				petugas=[{"employee": "EMP-001"}, {"employee": "EMP-002"}],
				logbook=[
					{"tindakan": "ITEM-001", "no_rm": " RM-001 "},
					{"tindakan": "ITEM-001", "nama_pasien": "Pasien Dua"},
					{"tindakan": "ITEM-001", "no_rm": "RM-001", "petugas": "Emp Dua"},
				],
			)
		self.assertEqual(len(doc.petugas), 2)
		self.assertEqual(len(doc.logbook_tenaga_kesehatan), 3)
		baris = doc.logbook_tenaga_kesehatan
		self.assertEqual(baris[0].no_rm, "RM-001")
		self.assertEqual(baris[0].nama_pasien, "Pasien Uji")
		self.assertEqual(baris[0].nama_tindakan, "Pasang Infus")
		self.assertEqual(baris[0].petugas, "Emp Satu")
		self.assertEqual(baris[1].no_rm, "RM-002")
		self.assertEqual(baris[1].nama_pasien, "Pasien Dua")
		self.assertEqual(baris[1].petugas, "Emp Satu")
		self.assertEqual(baris[2].petugas, "Emp Dua")

	def test_logbook_hanya_dari_pasien_dokumen(self):
		with patch.object(frappe.db, "get_value", side_effect=get_value_palsu):
			with self.assertRaises(frappe.ValidationError):
				self._buat(logbook=[{"tindakan": "ITEM-001", "no_rm": "RM-LAIN"}])
			with self.assertRaises(frappe.ValidationError):
				self._buat(logbook=[{"tindakan": "ITEM-001"}])
			with self.assertRaises(frappe.ValidationError):
				self._buat(logbook=[{"tindakan": "ITEM-NON-SERVICE", "no_rm": "RM-001"}])
			with self.assertRaises(frappe.ValidationError):
				self._buat(
					petugas=[{"employee": "EMP-001"}],
					logbook=[{"tindakan": "ITEM-001", "no_rm": "RM-001", "petugas": "Emp Lain"}],
				)

	def test_logbook_item_tindakan_perawat(self):
		with patch.object(frappe.db, "get_value", side_effect=get_value_palsu), patch(
			"eformulir.kinerja_pegawai.doctype.laporan_pekerjaan.laporan_pekerjaan.daftar_grup_tindakan_valid",
			return_value={"Services", "Service", "Respirasi", "Tindakan Perawat"},
		):
			doc = self._buat(logbook=[{"tindakan": "ITEM-NURSING", "no_rm": "RM-001"}])
			self.assertEqual(doc.logbook_tenaga_kesehatan[0].nama_tindakan, "Terapi Oksigen")

	def test_query_item_tindakan_perawat_sebelum_service(self):
		perawat = [
			frappe._dict(name="NS-0001", item_name="Terapi Oksigen", item_group="Respirasi"),
			frappe._dict(name="NS-0002", item_name="Pemantauan", item_group="Respirasi"),
		]
		service = [
			frappe._dict(name="SRV-001", item_name="Konsultasi", item_group="Services"),
		]
		urutan_grup = []

		def get_list_palsu(
			doctype, filters=None, or_filters=None, fields=None, order_by=None,
			limit_start=0, limit_page_length=None
		):
			grup = filters["item_group"][1]
			urutan_grup.append(grup)
			data = perawat if "Respirasi" in grup else service
			return data[limit_start : limit_start + limit_page_length]

		with patch(
			"eformulir.kinerja_pegawai.doctype.laporan_pekerjaan.laporan_pekerjaan.grup_tindakan_perawat",
			return_value=["Tindakan Perawat", "Respirasi"],
		), patch.object(frappe, "get_list", side_effect=get_list_palsu):
			hasil = query_item_tindakan("Item", "", "name", 0, 5, None)
			self.assertEqual([h[0] for h in hasil], ["NS-0001", "NS-0002", "SRV-001"])
			self.assertEqual(urutan_grup[0], ["Tindakan Perawat", "Respirasi"])
			self.assertEqual(urutan_grup[1], ["Services", "Service"])

			hasil = query_item_tindakan("Item", "", "name", 1, 2, None)
			self.assertEqual([h[0] for h in hasil], ["NS-0002", "SRV-001"])

	def test_path_dan_lookup_berkas_excel_terencode(self):
		class Berkas:
			file_url = "/files/Waktu%20Tunggu.xlsx"
			file_name = "Waktu Tunggu.xlsx"
			is_private = 0

			def get_full_path(self):
				return "/tidak/ada/Waktu%20Tunggu.xlsx"

		def get_files_path_palsu(*parts, is_private=0):
			folder = "private" if is_private else "public"
			return "/site/" + folder + "/files/" + "/".join(parts)

		with patch(
			"eformulir.kinerja_pegawai.doctype.laporan_pekerjaan.laporan_pekerjaan.get_files_path",
			side_effect=get_files_path_palsu,
		), patch(
			"eformulir.kinerja_pegawai.doctype.laporan_pekerjaan.laporan_pekerjaan.os.path.exists",
			side_effect=lambda path: path == "/site/public/files/Waktu Tunggu.xlsx",
		):
			self.assertEqual(
				_path_berkas_excel(Berkas()), "/site/public/files/Waktu Tunggu.xlsx"
			)

		def get_value_berkas(doctype, filters=None, fieldname="name", *args, **kwargs):
			if doctype == "File" and filters == {"file_url": "/files/Waktu Tunggu.xlsx"}:
				return "FILE-001"
			return None

		with patch.object(frappe.db, "get_value", side_effect=get_value_berkas), patch.object(
			frappe, "get_doc", return_value="DOK"
		):
			self.assertEqual(_ambil_berkas(file_url="/files/Waktu%20Tunggu.xlsx"), "DOK")

	def test_meta_dan_master_tindakan(self):
		pasien_meta = frappe.get_meta("Laporan Pekerjaan Pasien")
		self.assertIsNone(pasien_meta.get_field("waktu_daftar"))
		self.assertIsNone(pasien_meta.get_field("waktu_dilayani"))
		self.assertIsNotNone(pasien_meta.get_field("erm"))
		self.assertIsNotNone(pasien_meta.get_field("billing"))
		self.assertIsNotNone(pasien_meta.get_field("bukti_tindakan"))

		logbook_meta = frappe.get_meta("Logbook Tenaga Kesehatan")
		self.assertIsNone(logbook_meta.get_field("waktu"))
		self.assertEqual(logbook_meta.get_field("no_rm").fieldtype, "Autocomplete")
		self.assertEqual(logbook_meta.get_field("nama_pasien").fieldtype, "Data")
		self.assertTrue(logbook_meta.get_field("nama_pasien").read_only)
		self.assertEqual(logbook_meta.get_field("petugas").fieldtype, "Select")
		self.assertTrue(logbook_meta.get_field("petugas").in_list_view)
		petugas_meta = frappe.get_meta("Laporan Petugas")
		self.assertEqual(
			petugas_meta.get_field("nama").fetch_from, "employee.employee_name"
		)
		tindakan = logbook_meta.get_field("tindakan")
		self.assertEqual(tindakan.fieldtype, "Link")
		self.assertEqual(tindakan.options, "Item")
		self.assertFalse(tindakan.link_filters)

		parent_meta = frappe.get_meta("Laporan Pekerjaan")
		self.assertIsNone(parent_meta.get_field("naming_series"))
		self.assertEqual(parent_meta.get_field("petugas").options, "Laporan Petugas")
		self.assertEqual(parent_meta.get_field("logbook_tenaga_kesehatan").options, "Logbook Tenaga Kesehatan")
		self.assertTrue(parent_meta.get_field("dokter").read_only)
		self.assertTrue(parent_meta.get_field("tanggal_pelayanan").hidden)
		self.assertTrue(parent_meta.get_field("tanggal_pelayanan").read_only)
		self.assertFalse(parent_meta.get_field("tanggal_pelayanan").in_list_view)
		self.assertTrue(parent_meta.get_field("status_pekerjaan").read_only)
		self.assertTrue(parent_meta.get_field("status_sla").read_only)
		self.assertFalse(parent_meta.get_field("status_verifikasi").in_list_view)
		self.assertTrue(parent_meta.get_field("batas_sla").in_list_view)
		self.assertTrue(parent_meta.get_field("waktu_mulai_pelayanan").read_only)
		self.assertTrue(parent_meta.get_field("waktu_daftar_terakhir").read_only)
		self.assertTrue(parent_meta.get_field("waktu_selesai_praktik").read_only)
		self.assertTrue(parent_meta.get_field("batas_sla").read_only)
		self.assertTrue(pasien_meta.get_field("status").read_only)
		self.assertFalse(pasien_meta.get_field("no_antrian").in_list_view)
		self.assertIn("Tidak Ada Tindakan", pasien_meta.get_field("bukti_tindakan").options)
		self.assertNotIn("Tidak Berlaku", pasien_meta.get_field("bukti_tindakan").options)
		self.assertIsNotNone(parent_meta.get_field("catatan"))

		urutan = [f.fieldname for f in parent_meta.fields]
		self.assertLess(urutan.index("section_petugas"), urutan.index("section_pasien"))
		self.assertLess(urutan.index("section_pasien"), urutan.index("section_logbook"))
		self.assertLess(urutan.index("section_logbook"), urutan.index("section_catatan"))
		self.assertLess(urutan.index("section_catatan"), urutan.index("catatan"))
		self.assertLess(urutan.index("catatan"), urutan.index("section_identitas"))
		self.assertLess(urutan.index("section_identitas"), urutan.index("section_status"))
		self.assertTrue(parent_meta.is_submittable)
		self.assertFalse(parent_meta.get_field("logbook_tenaga_kesehatan").reqd)
		self.assertFalse(logbook_meta.get_field("tindakan").reqd)

	def test_monitoring_pelaporan(self):
		pegawai = [
			{
				"name": "EMP-1",
				"employee_name": "Perawat A",
				"designation": "Staf Perawat",
				"user_id": "a@example.com",
			},
			{
				"name": "EMP-2",
				"employee_name": "Fisio B",
				"designation": "Staf Fisioterapis",
				"user_id": "b@example.com",
			},
			{
				"name": "EMP-3",
				"employee_name": "Admin C",
				"designation": "Staf Administrasi",
				"user_id": "c@example.com",
			},
		]
		dokumen = [
			{
				"name": "LP-1",
				"dokter": "dr. A",
				"docstatus": 1,
				"status_pekerjaan": "Selesai",
				"modified": "2027-01-01 10:00:00",
			},
			{
				"name": "LP-2",
				"dokter": "dr. B",
				"docstatus": 0,
				"status_pekerjaan": "Belum Dikerjakan",
				"modified": "2027-01-01 11:00:00",
			},
		]
		petugas = [
			{"parent": "LP-1", "employee": "EMP-1", "nama": "Perawat A", "idx": 1},
			{"parent": "LP-1", "employee": "EMP-3", "nama": "Admin C", "idx": 2},
			{"parent": "LP-2", "employee": "EMP-2", "nama": "Fisio B", "idx": 1},
			{"parent": "LP-2", "employee": "EMP-3", "nama": "Admin C", "idx": 2},
		]
		hasil = susun_monitoring(pegawai, dokumen, petugas, "2027-01-01")
		self.assertEqual(
			hasil["ringkasan"],
			{"total_pegawai": 3, "sudah_melapor": 2, "belum_melapor": 1},
		)
		peta = {b["employee"]: b for b in hasil["pegawai"]}
		self.assertEqual(peta["EMP-1"]["status"], "Sudah")
		self.assertEqual(peta["EMP-1"]["dokumen"], ["LP-1"])
		self.assertEqual(peta["EMP-2"]["status"], "Belum")
		self.assertEqual(peta["EMP-2"]["draft"], ["LP-2"])
		self.assertEqual(peta["EMP-3"]["status"], "Sudah")
		self.assertEqual(peta["EMP-3"]["dokumen"], ["LP-1"])
		self.assertEqual(peta["EMP-3"]["draft"], ["LP-2"])
		self.assertEqual(len(hasil["dokumen_terkirim"]), 1)
		self.assertEqual(len(hasil["dokumen_draft"]), 1)
		self.assertEqual(hasil["dokumen_draft"][0]["petugas"], ["Fisio B", "Admin C"])
		self.assertEqual(len(DAFTAR_DESIGNATION), 11)
		self.assertIn("Staf Terapi Perilaku", DAFTAR_DESIGNATION)

		rekap = {d["designation"]: d for d in hasil["per_designation"]}
		self.assertEqual(len(hasil["per_designation"]), 11)
		self.assertEqual(
			rekap["Staf Perawat"],
			{"designation": "Staf Perawat", "total": 1, "sudah": 1, "belum": 0, "nama_belum": []},
		)
		self.assertEqual(rekap["Staf Fisioterapis"]["belum"], 1)
		self.assertEqual(rekap["Staf Fisioterapis"]["nama_belum"], ["Fisio B"])
		self.assertEqual(rekap["Staf Administrasi"]["sudah"], 1)
		self.assertEqual(rekap["Staf Administrasi"]["nama_belum"], [])
		self.assertEqual(rekap["Staf Bidan"]["total"], 0)
		self.assertEqual(rekap["Staf Bidan"]["nama_belum"], [])

	def test_dasbor(self):
		sekarang = get_datetime("2027-01-01 15:00:00")
		tanggal = sekarang.date()
		rows = [
			{
				"name": "LP-0001",
				"baris": "LP-0001-row1",
				"nama_pasien": "Pasien Selesai",
				"no_rm": "RM-100",
				"dokter": "dr. A",
				"erm": "Lengkap",
				"billing": "Sudah",
				"bukti_tindakan": "Ya",
				"kekurangan": "",
				"nama_petugas": "Petugas 1",
				"batas_sla": get_datetime("2027-01-01 14:00:00"),
				"waktu_selesai": get_datetime("2027-01-01 13:30:00"),
				"docstatus": 1,
				"waktu_submit": get_datetime("2027-01-01 13:30:00"),
			},
			{
				"name": "LP-0002",
				"baris": "LP-0002-row1",
				"nama_pasien": "Pasien Belum",
				"no_rm": "RM-101",
				"dokter": "dr. B",
				"erm": "Lengkap",
				"billing": "Sudah",
				"bukti_tindakan": "Belum Diperiksa",
				"kekurangan": "",
				"nama_petugas": "Petugas 2",
				"batas_sla": get_datetime("2027-01-01 14:00:00"),
				"waktu_selesai": None,
				"docstatus": 0,
				"waktu_submit": None,
			},
		]

		data = susun_dasbor(rows, tanggal, sekarang)
		self.assertEqual(
			data["ringkasan"],
			{
				"pasien_hari_ini": 2,
				"pekerjaan_selesai": 1,
				"belum_selesai": 1,
				"lewat_sla": 1,
			},
		)
		self.assertEqual(
			data["kelengkapan"],
			{"erm": 100, "billing": 100, "bukti_tindakan": 50},
		)
		self.assertEqual(len(data["perlu_tindak_lanjut"]), 1)
		row = data["perlu_tindak_lanjut"][0]
		self.assertEqual(row["name"], "LP-0002")
		self.assertEqual(row["pasien"], "Pasien Belum")
		self.assertEqual(row["kekurangan"], "Bukti Tindakan")
		self.assertEqual(row["batas_sla"], "14.00")
		self.assertTrue(row["lewat_sla"])

	def test_baca_header_excel(self):
		rows = [
			["Laporan Waktu Tunggu Pasien"],
			["#", "No Antrian", "No RM", "Nama Pasien", "Dokter", "Waktu Daftar", "Waktu Selesai"],
			[
				None,
				"SUK - 1",
				"00065739",
				"ABDUL HADI",
				"DIAH SUKMAWATI HIDAYAH, DR, MMR, SP.PD",
				datetime.datetime(2026, 12, 31, 14, 21, 29),
				None,
			],
		]
		kolom, mulai = cari_header(rows)
		self.assertEqual(mulai, 2)
		self.assertEqual(kolom["no_antrian"], 1)
		self.assertEqual(kolom["no_rm"], 2)
		self.assertEqual(kolom["nama_pasien"], 3)
		self.assertEqual(kolom["dokter"], 4)
		self.assertEqual(kolom["waktu_daftar"], 5)
		self.assertNotIn("waktu_dilayani", kolom)
		self.assertIsNone(cari_header([["foo", "bar"]])[0])

	def test_cocokkan_nama_dokter(self):
		self.assertTrue(
			dokter_sama("DIAH SUKMAWATI HIDAYAH, DR, MMR, SP.PD", "DIAH SUKMAWATI HIDAYAH, DR, MMR, SP.PD")
		)
		self.assertTrue(dokter_sama("diah sukmawati hidayah", "DIAH SUKMAWATI HIDAYAH, DR, MMR, SP.PD"))
		self.assertFalse(dokter_sama("ANDI WIJAYA, DR", "DIAH SUKMAWATI HIDAYAH, DR, MMR, SP.PD"))
