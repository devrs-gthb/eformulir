# Copyright (c) 2027, Instalasi Rawat Jalan and Contributors
# See license.txt

import frappe
from frappe.tests import UnitTestCase
from frappe.utils import add_to_date, get_datetime, now_datetime, nowdate

from eformulir.kinerja_pegawai.page.dasbor_kinerja_pegawai.dasbor_kinerja_pegawai import susun_dasbor


class UnitTestLaporanPekerjaan(UnitTestCase):
	def _buat(self, **kwargs):
		data = {
			"doctype": "Laporan Pekerjaan",
			"tanggal_pelayanan": nowdate(),
			"no_rm": "RM-001",
			"nama_pasien": "Pasien Uji",
			"dokter": "EMP-001",
			"waktu_selesai_praktik": add_to_date(now_datetime(), hours=-3),
			"erm": "Belum Diperiksa",
			"billing": "Belum Diperiksa",
			"bukti_tindakan": "Belum Diperiksa",
		}
		data.update(kwargs)
		doc = frappe.get_doc(data)
		doc.validate()
		return doc

	def test_sla_dan_checklist(self):
		doc = self._buat()
		self.assertEqual(doc.batas_sla, add_to_date(doc.waktu_selesai_praktik, hours=2))
		self.assertEqual(doc.status_pekerjaan, "Belum Dikerjakan")
		self.assertEqual(doc.status_sla, "Melewati SLA")
		self.assertEqual(doc.kekurangan, "ERM, Billing, bukti")

		doc.erm = "Lengkap"
		doc.billing = "Sudah"
		doc.validate()
		self.assertEqual(doc.status_pekerjaan, "Dalam Proses")
		self.assertEqual(doc.kekurangan, "bukti")
		self.assertTrue(doc.waktu_erm_lengkap)
		self.assertTrue(doc.waktu_billing_selesai)
		self.assertFalse(doc.waktu_selesai_pekerjaan)

		doc.bukti_tindakan = "Tidak Berlaku"
		doc.validate()
		self.assertEqual(doc.status_pekerjaan, "Selesai")
		self.assertEqual(doc.kekurangan, "")
		self.assertTrue(doc.waktu_bukti_tindakan)
		self.assertTrue(doc.waktu_selesai_pekerjaan)

	def test_verifikasi_dikembalikan(self):
		doc = self._buat(erm="Lengkap", billing="Sudah", bukti_tindakan="Ya")
		self.assertEqual(doc.status_pekerjaan, "Selesai")

		doc.status_verifikasi = "Dikembalikan"
		doc.validate()
		self.assertEqual(doc.status_pekerjaan, "Perlu Perbaikan")
		self.assertFalse(doc.waktu_selesai_pekerjaan)

	def test_dasbor(self):
		sekarang = get_datetime("2027-01-01 15:00:00")
		tanggal = sekarang.date()
		rows = [
			{
				"name": "LP-0001",
				"nama_pasien": "Pasien Selesai",
				"no_rm": "RM-100",
				"nama_dokter": "dr. A",
				"nama_petugas": "Petugas 1",
				"erm": "Lengkap",
				"billing": "Sudah",
				"bukti_tindakan": "Ya",
				"kekurangan": "",
				"status_pekerjaan": "Selesai",
				"batas_sla": get_datetime("2027-01-01 14:00:00"),
				"waktu_selesai_pekerjaan": get_datetime("2027-01-01 13:30:00"),
			},
			{
				"name": "LP-0002",
				"nama_pasien": "Pasien Belum",
				"no_rm": "RM-101",
				"nama_dokter": "dr. B",
				"nama_petugas": "Petugas 2",
				"erm": "Lengkap",
				"billing": "Belum Diperiksa",
				"bukti_tindakan": "Belum Diperiksa",
				"kekurangan": "",
				"status_pekerjaan": "Dalam Proses",
				"batas_sla": get_datetime("2027-01-01 14:00:00"),
				"waktu_selesai_pekerjaan": None,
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
		self.assertEqual(data["kelengkapan"], {"erm": 100, "billing": 50, "bukti_tindakan": 50})
		self.assertEqual(len(data["perlu_tindak_lanjut"]), 1)
		row = data["perlu_tindak_lanjut"][0]
		self.assertEqual(row["pasien"], "Pasien Belum")
		self.assertEqual(row["kekurangan"], "Billing, bukti")
		self.assertEqual(row["batas_sla"], "14.00")
		self.assertTrue(row["lewat_sla"])
