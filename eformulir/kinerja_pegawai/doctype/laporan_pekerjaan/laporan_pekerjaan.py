# Copyright (c) 2027, Instalasi Rawat Jalan and contributors
# For license information, please see license.txt

import frappe
from frappe.model.document import Document
from frappe.utils import add_to_date, get_datetime, now_datetime

BUKTI_LENGKAP = ("Ya", "Tidak Berlaku")
SLA_JAM = 2


def hitung_kekurangan(erm, billing, bukti_tindakan):
	"""Komponen checklist yang belum lengkap."""
	kurang = []
	if erm != "Lengkap":
		kurang.append("ERM")
	if billing != "Sudah":
		kurang.append("Billing")
	if bukti_tindakan not in BUKTI_LENGKAP:
		kurang.append("bukti")
	return kurang


class LaporanPekerjaan(Document):
	def validate(self):
		self.isi_nama_pegawai()
		self.hitung_status()

	def isi_nama_pegawai(self):
		if self.dokter:
			self.nama_dokter = frappe.db.get_value("Employee", self.dokter, "employee_name")
		if self.petugas:
			self.nama_petugas = frappe.db.get_value("Employee", self.petugas, "employee_name")

	def hitung_status(self):
		sekarang = now_datetime()
		self.batas_sla = (
			add_to_date(self.waktu_selesai_praktik, hours=SLA_JAM) if self.waktu_selesai_praktik else None
		)

		self.waktu_erm_lengkap = _cap_waktu(self.waktu_erm_lengkap, self.erm == "Lengkap", sekarang)
		self.waktu_billing_selesai = _cap_waktu(self.waktu_billing_selesai, self.billing == "Sudah", sekarang)
		self.waktu_bukti_tindakan = _cap_waktu(
			self.waktu_bukti_tindakan, self.bukti_tindakan in BUKTI_LENGKAP, sekarang
		)

		kurang = hitung_kekurangan(self.erm, self.billing, self.bukti_tindakan)
		self.kekurangan = ", ".join(kurang)

		if kurang or self.status_verifikasi == "Dikembalikan":
			self.waktu_selesai_pekerjaan = None
		elif not self.waktu_selesai_pekerjaan:
			self.waktu_selesai_pekerjaan = sekarang

		if self.status_verifikasi == "Dikembalikan":
			self.status_pekerjaan = "Perlu Perbaikan"
		elif not kurang:
			self.status_pekerjaan = "Selesai"
		elif any(x != "Belum Diperiksa" for x in (self.erm, self.billing, self.bukti_tindakan)):
			self.status_pekerjaan = "Dalam Proses"
		else:
			self.status_pekerjaan = "Belum Dikerjakan"

		self.status_sla = self.hitung_status_sla(sekarang)

	def hitung_status_sla(self, sekarang):
		if not self.batas_sla:
			return "Belum Dimulai"
		batas = get_datetime(self.batas_sla)
		if self.waktu_selesai_pekerjaan:
			return "Dalam SLA" if get_datetime(self.waktu_selesai_pekerjaan) <= batas else "Melewati SLA"
		return "Melewati SLA" if sekarang > batas else "Dalam SLA"


def _cap_waktu(waktu_lama, selesai, sekarang):
	if not selesai:
		return None
	return waktu_lama or sekarang
