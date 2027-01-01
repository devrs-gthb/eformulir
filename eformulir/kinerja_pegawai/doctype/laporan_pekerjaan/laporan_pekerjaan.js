// Copyright (c) 2027, Instalasi Rawat Jalan and contributors
// For license information, please see license.txt

frappe.ui.form.on("Laporan Pekerjaan", {
	dokter(frm) {
		isi_nama(frm, "dokter", "nama_dokter");
	},
	petugas(frm) {
		isi_nama(frm, "petugas", "nama_petugas");
	},
});

function isi_nama(frm, field, target) {
	if (!frm.doc[field]) {
		frm.set_value(target, "");
		return;
	}
	frappe.db.get_value("Employee", frm.doc[field], "employee_name", (r) => {
		frm.set_value(target, (r && r.employee_name) || "");
	});
}
