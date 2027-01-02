# Copyright (c) 2027, Instalasi Rawat Jalan and contributors
# For license information, please see license.txt

import frappe
from frappe.utils import get_datetime, getdate, now_datetime, nowdate

from eformulir.kinerja_pegawai.doctype.laporan_pekerjaan.laporan_pekerjaan import (
	BILLING_LENGKAP,
	BUKTI_LENGKAP,
	ERM_LENGKAP,
	baris_lengkap,
	hitung_kekurangan,
)


@frappe.whitelist()
def get_dasbor(tanggal=None):
	frappe.has_permission("Laporan Pekerjaan", "read", throw=True)
	tanggal = getdate(tanggal or nowdate())

	induk = frappe.get_all(
		"Laporan Pekerjaan",
		filters={"tanggal_pelayanan": tanggal},
		fields=["name", "dokter", "batas_sla", "docstatus", "waktu_submit", "modified"],
	)
	if not induk:
		return susun_dasbor([], tanggal)

	peta = {d.name: d for d in induk}
	petugas_per_induk = {name: [] for name in peta}
	for p in frappe.get_all(
		"Laporan Petugas",
		filters={"parent": ["in", list(peta.keys())], "parenttype": "Laporan Pekerjaan"},
		fields=["parent", "employee", "nama"],
		order_by="parent, idx",
	):
		nama = (p.nama or "").strip()
		if not nama and p.employee:
			nama = frappe.db.get_value("Employee", p.employee, "employee_name") or p.employee
		if nama:
			petugas_per_induk[p.parent].append(nama)

	anak = frappe.get_all(
		"Laporan Pekerjaan Pasien",
		filters={"parent": ["in", list(peta.keys())]},
		fields=[
			"name",
			"parent",
			"no_antrian",
			"no_rm",
			"nama_pasien",
			"erm",
			"billing",
			"bukti_tindakan",
			"kekurangan",
			"waktu_selesai",
		],
	)

	baris = []
	for a in anak:
		p = peta[a.parent]
		baris.append(
			{
				"name": p.name,
				"baris": a.name,
				"no_antrian": a.no_antrian,
				"no_rm": a.no_rm,
				"nama_pasien": a.nama_pasien,
				"dokter": p.dokter,
				"erm": a.erm,
				"billing": a.billing,
				"bukti_tindakan": a.bukti_tindakan,
				"kekurangan": a.kekurangan,
				"nama_petugas": ", ".join(petugas_per_induk.get(p.name) or []),
				"batas_sla": p.batas_sla,
				"waktu_selesai": a.waktu_selesai,
				"docstatus": p.docstatus,
				"waktu_submit": p.waktu_submit,
				"modified": p.modified,
			}
		)
	return susun_dasbor(baris, tanggal)


def susun_dasbor(rows, tanggal, sekarang=None):
	tanggal = getdate(tanggal)
	sekarang = sekarang or now_datetime()
	total = len(rows)
	selesai = [
		row
		for row in rows
		if baris_lengkap(row.get("erm"), row.get("billing"), row.get("bukti_tindakan"))
	]

	return {
		"tanggal": str(tanggal),
		"ringkasan": {
			"pasien_hari_ini": total,
			"pekerjaan_selesai": len(selesai),
			"belum_selesai": total - len(selesai),
			"lewat_sla": sum(1 for row in rows if _lewat_sla(row, sekarang)),
		},
		"kelengkapan": {
			"erm": _persen(sum(1 for row in rows if row.get("erm") == ERM_LENGKAP), total),
			"billing": _persen(sum(1 for row in rows if row.get("billing") == BILLING_LENGKAP), total),
			"bukti_tindakan": _persen(
				sum(1 for row in rows if row.get("bukti_tindakan") in BUKTI_LENGKAP), total
			),
		},
		"perlu_tindak_lanjut": [
			_baris_tindak_lanjut(row, tanggal, sekarang)
			for row in rows
			if not baris_lengkap(row.get("erm"), row.get("billing"), row.get("bukti_tindakan"))
		],
	}


def _lewat_sla(row, sekarang):
	if not row.get("batas_sla"):
		return False
	batas = get_datetime(row.get("batas_sla"))
	if row.get("docstatus") == 1:
		waktu_submit = row.get("waktu_submit") or row.get("modified")
		return get_datetime(waktu_submit) > batas if waktu_submit else False
	return sekarang > batas


def _baris_tindak_lanjut(row, tanggal, sekarang):
	kekurangan = row.get("kekurangan") or ", ".join(
		hitung_kekurangan(row.get("erm"), row.get("billing"), row.get("bukti_tindakan"))
	)
	return {
		"name": row.get("name"),
		"baris": row.get("baris"),
		"pasien": row.get("nama_pasien"),
		"no_rm": row.get("no_rm"),
		"dokter": row.get("dokter"),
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
