# Copyright (c) 2027, Instalasi Rawat Jalan and Contributors
# See license.txt

import datetime

import frappe
from frappe.tests import UnitTestCase
from frappe.utils import add_to_date, get_datetime, now_datetime

from eformulir.kinerja_pegawai.doctype.laporan_pekerjaan.laporan_pekerjaan import (
	cari_header,
	dokter_sama,
)
from eformulir.kinerja_pegawai.page.dasbor_kinerja_pegawai.dasbor_kinerja_pegawai import susun_dasbor


class UnitTestLaporanPekerjaan(UnitTestCase):
	def _buat(self, baris=None, **kwargs):
		data = {
			"doctype": "Laporan Pekerjaan",
			"tanggal_pelayanan": "2099-01-02",
			"dokter": "EMP-001",
			"waktu_selesai_praktik": add_to_date(now_datetime(), hours=-3),
		}
		data.update(kwargs)
		doc = frappe.get_doc(data)
		for b in baris or [{"no_rm": "RM-001", "nama_pasien": "Pasien Uji"}]:
			doc.append("pasien", b)
		doc.validate()
		return doc

	def test_checklist_dan_sla(self):
		doc = self._buat()
		self.assertEqual(doc.batas_sla, add_to_date(doc.waktu_selesai_praktik, hours=2))
		self.assertEqual(doc.status_pekerjaan, "Belum Dikerjakan")
		self.assertEqual(doc.status_sla, "Melewati SLA")
		baris = doc.pasien[0]
		self.assertEqual(baris.kekurangan, "Berkas, Tindakan")
		self.assertEqual(baris.status, "Belum Dikerjakan")
		self.assertFalse(baris.diisi_oleh)
		self.assertFalse(baris.waktu_selesai)

		baris.kelengkapan_berkas = "Lengkap"
		doc.validate()
		self.assertEqual(baris.kekurangan, "Tindakan")
		self.assertEqual(baris.status, "Dalam Proses")
		self.assertEqual(baris.diisi_oleh, frappe.session.user)
		self.assertEqual(doc.status_pekerjaan, "Dalam Proses")
		self.assertFalse(doc.waktu_selesai_pekerjaan)

		baris.tindakan_keperawatan = "Sudah"
		doc.validate()
		self.assertEqual(baris.kekurangan, "")
		self.assertEqual(baris.status, "Selesai")
		self.assertTrue(baris.waktu_selesai)
		self.assertEqual(doc.status_pekerjaan, "Selesai")
		self.assertTrue(doc.waktu_selesai_pekerjaan)
		self.assertEqual(doc.status_sla, "Melewati SLA")

	def test_selesai_dalam_sla(self):
		doc = self._buat(
			waktu_selesai_praktik=now_datetime(),
			baris=[
				{
					"no_rm": "RM-002",
					"nama_pasien": "Pasien Tepat Waktu",
					"kelengkapan_berkas": "Lengkap",
					"tindakan_keperawatan": "Sudah",
				}
			],
		)
		self.assertEqual(doc.status_pekerjaan, "Selesai")
		self.assertEqual(doc.status_sla, "Dalam SLA")

	def test_verifikasi_dikembalikan(self):
		doc = self._buat(
			baris=[
				{
					"no_rm": "RM-003",
					"nama_pasien": "Pasien Dikembalikan",
					"kelengkapan_berkas": "Lengkap",
					"tindakan_keperawatan": "Sudah",
				}
			]
		)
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
				"baris": "LP-0001-row1",
				"nama_pasien": "Pasien Selesai",
				"no_rm": "RM-100",
				"nama_dokter": "dr. A",
				"kelengkapan_berkas": "Lengkap",
				"tindakan_keperawatan": "Sudah",
				"kekurangan": "",
				"nama_petugas": "Petugas 1",
				"batas_sla": get_datetime("2027-01-01 14:00:00"),
				"waktu_selesai": get_datetime("2027-01-01 13:30:00"),
			},
			{
				"name": "LP-0002",
				"baris": "LP-0002-row1",
				"nama_pasien": "Pasien Belum",
				"no_rm": "RM-101",
				"nama_dokter": "dr. B",
				"kelengkapan_berkas": "Lengkap",
				"tindakan_keperawatan": "Belum Diperiksa",
				"kekurangan": "",
				"nama_petugas": "Petugas 2",
				"batas_sla": get_datetime("2027-01-01 14:00:00"),
				"waktu_selesai": None,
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
		self.assertEqual(data["kelengkapan"], {"berkas": 100, "tindakan": 50})
		self.assertEqual(len(data["perlu_tindak_lanjut"]), 1)
		row = data["perlu_tindak_lanjut"][0]
		self.assertEqual(row["name"], "LP-0002")
		self.assertEqual(row["pasien"], "Pasien Belum")
		self.assertEqual(row["kekurangan"], "Tindakan")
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
		self.assertIsNone(kolom.get("waktu_dilayani"))
		self.assertIsNone(cari_header([["foo", "bar"]])[0])

	def test_cocokkan_nama_dokter(self):
		self.assertTrue(
			dokter_sama("DIAH SUKMAWATI HIDAYAH, DR, MMR, SP.PD", "DIAH SUKMAWATI HIDAYAH, DR, MMR, SP.PD")
		)
		self.assertTrue(dokter_sama("diah sukmawati hidayah", "DIAH SUKMAWATI HIDAYAH, DR, MMR, SP.PD"))
		self.assertFalse(dokter_sama("ANDI WIJAYA, DR", "DIAH SUKMAWATI HIDAYAH, DR, MMR, SP.PD"))
