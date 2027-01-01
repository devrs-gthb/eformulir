# Copyright (c) 2027, Instalasi Rawat Jalan and contributors
# For license information, please see license.txt

import frappe
from frappe.utils import getdate, nowdate

DAFTAR_DESIGNATION = (
	"Staf Perawat",
	"Staf Fisioterapis",
	"Staf Terapis Wicara",
	"Staf Bidan",
	"Staf Terapis Gigi dan Mulut",
	"Staf Optometrist",
	"Staf Perawat Urology Center",
	"Staf Perawat Eye Center",
	"Staf Administrasi",
	"Staf Terapi Okupasi",
	"Staf Terapi Perilaku",
)


@frappe.whitelist()
def get_monitoring(tanggal=None):
	frappe.has_permission("Laporan Pekerjaan", "read", throw=True)
	tanggal = getdate(tanggal or nowdate())

	pegawai = frappe.get_all(
		"Employee",
		filters={"status": "Active", "designation": ["in", DAFTAR_DESIGNATION]},
		fields=["name", "employee_name", "designation", "user_id"],
		order_by="designation asc, employee_name asc",
		limit_page_length=0,
	)
	dokumen = frappe.get_all(
		"Laporan Pekerjaan",
		filters={"tanggal_pelayanan": tanggal, "docstatus": ["in", [0, 1]]},
		fields=["name", "dokter", "docstatus", "modified", "status_pekerjaan", "status_sla"],
		order_by="modified desc",
		limit_page_length=0,
	)
	petugas = []
	if dokumen:
		petugas = frappe.get_all(
			"Laporan Petugas",
			filters={
				"parent": ["in", [d["name"] for d in dokumen]],
				"parenttype": "Laporan Pekerjaan",
			},
			fields=["parent", "employee", "nama", "idx"],
			order_by="parent, idx",
			limit_page_length=0,
		)
	return susun_monitoring(pegawai, dokumen, petugas, tanggal)


def susun_monitoring(pegawai, dokumen, petugas, tanggal):
	peta_dokumen = {d["name"]: d for d in dokumen}
	terkirim_per_pegawai = {}
	draft_per_pegawai = {}
	petugas_per_dokumen = {}
	pelapor_per_dokumen = {}
	for p in sorted(petugas, key=lambda x: (x.get("parent") or "", x.get("idx") or 0)):
		doc = peta_dokumen.get(p.get("parent"))
		nama = (p.get("nama") or "").strip() or p.get("employee") or ""
		if doc and nama:
			petugas_per_dokumen.setdefault(doc["name"], []).append(nama)
		if not doc:
			continue
		# Petugas pelapor adalah baris pertama tabel Petugas.
		if doc["name"] not in pelapor_per_dokumen:
			pelapor_per_dokumen[doc["name"]] = p
	for parent, p in pelapor_per_dokumen.items():
		doc = peta_dokumen[parent]
		if not p.get("employee"):
			continue
		if doc.get("docstatus") == 1:
			terkirim_per_pegawai.setdefault(p["employee"], []).append(doc["name"])
		else:
			draft_per_pegawai.setdefault(p["employee"], []).append(doc["name"])

	baris = []
	for e in pegawai:
		terkirim = sorted(set(terkirim_per_pegawai.get(e["name"], [])))
		draft = sorted(set(draft_per_pegawai.get(e["name"], [])))
		baris.append(
			{
				"employee": e["name"],
				"employee_name": e.get("employee_name") or e["name"],
				"designation": e.get("designation") or "",
				"user_id": e.get("user_id") or "",
				"status": "Sudah" if terkirim else "Belum",
				"dokumen": terkirim,
				"draft": draft,
			}
		)

	belum = [b for b in baris if b["status"] == "Belum"]
	dokumen_terkirim = [
		{
			"name": d["name"],
			"dokter": d.get("dokter") or "",
			"status_pekerjaan": d.get("status_pekerjaan") or "",
			"modified": d.get("modified"),
		}
		for d in dokumen
		if d.get("docstatus") == 1
	]
	dokumen_draft = [
		{
			"name": d["name"],
			"dokter": d.get("dokter") or "",
			"status_pekerjaan": d.get("status_pekerjaan") or "",
			"modified": d.get("modified"),
			"petugas": petugas_per_dokumen.get(d["name"], []),
		}
		for d in dokumen
		if d.get("docstatus") != 1
	]

	per_designation = []
	for designation in DAFTAR_DESIGNATION:
		anggota = [b for b in baris if b["designation"] == designation]
		belum_anggota = [b["employee_name"] for b in anggota if b["status"] != "Sudah"]
		per_designation.append(
			{
				"designation": designation,
				"total": len(anggota),
				"sudah": len(anggota) - len(belum_anggota),
				"belum": len(belum_anggota),
				"nama_belum": belum_anggota,
			}
		)

	return {
		"tanggal": str(getdate(tanggal)),
		"ringkasan": {
			"total_pegawai": len(baris),
			"sudah_melapor": len(baris) - len(belum),
			"belum_melapor": len(belum),
		},
		"per_designation": per_designation,
		"pegawai": baris,
		"dokumen_terkirim": dokumen_terkirim,
		"dokumen_draft": dokumen_draft,
	}
