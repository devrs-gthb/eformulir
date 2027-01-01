import frappe

from eformulir.kinerja_pegawai.page.monitoring_pelaporan.monitoring_pelaporan import (
	DAFTAR_DESIGNATION,
)


def execute():
	for nama in DAFTAR_DESIGNATION:
		if not frappe.db.exists("Designation", nama):
			frappe.get_doc({"doctype": "Designation", "designation_name": nama}).insert(
				ignore_permissions=True
			)
