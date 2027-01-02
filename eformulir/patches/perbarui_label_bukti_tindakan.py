import frappe

from eformulir.kinerja_pegawai.doctype.laporan_pekerjaan.laporan_pekerjaan import hitung_kekurangan


def execute():
	rows = frappe.get_all(
		"Laporan Pekerjaan Pasien",
		fields=["name", "erm", "billing", "bukti_tindakan", "kekurangan"],
	)
	for row in rows:
		kurang = ", ".join(hitung_kekurangan(row.erm, row.billing, row.bukti_tindakan))
		if (row.kekurangan or "") != kurang:
			frappe.db.set_value(
				"Laporan Pekerjaan Pasien", row.name, "kekurangan", kurang, update_modified=False
			)
