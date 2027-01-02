import frappe
from frappe.utils import now_datetime

from eformulir.kinerja_pegawai.doctype.laporan_pekerjaan.laporan_pekerjaan import (
	status_sla_dari,
)


def execute():
	sekarang = now_datetime()
	rows = frappe.get_all(
		"Laporan Pekerjaan",
		filters={"docstatus": ["in", [0, 1]]},
		fields=["name", "docstatus", "batas_sla", "waktu_submit", "modified", "status_sla"],
	)
	for row in rows:
		waktu_submit = row.waktu_submit if row.docstatus == 1 else None
		if row.docstatus == 1 and not waktu_submit:
			waktu_submit = row.modified
		status = status_sla_dari(row.batas_sla, waktu_submit, row.docstatus, sekarang)
		perubahan = {}
		if (row.waktu_submit or None) != (waktu_submit or None):
			perubahan["waktu_submit"] = waktu_submit
		if (row.status_sla or None) != status:
			perubahan["status_sla"] = status
		if perubahan:
			frappe.db.set_value("Laporan Pekerjaan", row.name, perubahan, update_modified=False)
