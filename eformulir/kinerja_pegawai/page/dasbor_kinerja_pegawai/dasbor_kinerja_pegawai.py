# Copyright (c) 2027, Instalasi Rawat Jalan and contributors
# For license information, please see license.txt

import frappe
from frappe.utils import get_datetime, getdate, now_datetime, nowdate

from eformulir.kinerja_pegawai.doctype.laporan_pekerjaan.laporan_pekerjaan import (
	BUKTI_LENGKAP,
	hitung_kekurangan,
)


@frappe.whitelist()
def get_dasbor(tanggal=None):
	frappe.has_permission("Laporan Pekerjaan", "read", throw=True)
	tanggal = getdate(tanggal or nowdate())

	rows = frappe.get_all(
		"Laporan Pekerjaan",
		filters={"tanggal_pelayanan": tanggal},
		fields=[
			"name",
			"nama_pasien",
			"no_rm",
			"nama_dokter",
			"nama_petugas",
			"erm",
			"billing",
			"bukti_tindakan",
			"kekurangan",
			"status_pekerjaan",
			"batas_sla",
			"waktu_selesai_pekerjaan",
		],
		order_by="batas_sla asc, nama_pasien asc",
	)
	return susun_dasbor(rows, tanggal)


def susun_dasbor(rows, tanggal, sekarang=None):
	tanggal = getdate(tanggal)
	sekarang = sekarang or now_datetime()
	total = len(rows)
	selesai = [row for row in rows if row.get("status_pekerjaan") == "Selesai"]

	return {
		"tanggal": str(tanggal),
		"ringkasan": {
			"pasien_hari_ini": total,
			"pekerjaan_selesai": len(selesai),
			"belum_selesai": total - len(selesai),
			"lewat_sla": sum(1 for row in rows if _lewat_sla(row, sekarang)),
		},
		"kelengkapan": {
			"erm": _persen(sum(1 for row in rows if row.get("erm") == "Lengkap"), total),
			"billing": _persen(sum(1 for row in rows if row.get("billing") == "Sudah"), total),
			"bukti_tindakan": _persen(
				sum(1 for row in rows if row.get("bukti_tindakan") in BUKTI_LENGKAP), total
			),
		},
		"perlu_tindak_lanjut": [
			_baris_tindak_lanjut(row, tanggal, sekarang)
			for row in rows
			if row.get("status_pekerjaan") != "Selesai"
		],
	}


def _lewat_sla(row, sekarang):
	if not row.get("batas_sla"):
		return False
	batas = get_datetime(row.get("batas_sla"))
	if row.get("waktu_selesai_pekerjaan"):
		return get_datetime(row.get("waktu_selesai_pekerjaan")) > batas
	return sekarang > batas


def _baris_tindak_lanjut(row, tanggal, sekarang):
	kekurangan = row.get("kekurangan") or ", ".join(
		hitung_kekurangan(row.get("erm"), row.get("billing"), row.get("bukti_tindakan"))
	)
	return {
		"name": row.get("name"),
		"pasien": row.get("nama_pasien"),
		"no_rm": row.get("no_rm"),
		"dokter": row.get("nama_dokter"),
		"kekurangan": kekurangan,
		"petugas": row.get("nama_petugas"),
		"batas_sla": _format_batas_sla(row.get("batas_sla"), tanggal),
		"lewat_sla": _lewat_sla(row, sekarang),
	}


def _format_batas_sla(nilai, tanggal):
	if not nilai:
		return "-"
	batas = get_datetime(nilai)
	if getdate(batas) == getdate(tanggal):
		return batas.strftime("%H.%M")
	return batas.strftime("%d-%m %H.%M")


def _persen(bagian, total):
	return round(bagian * 100 / total) if total else 0
