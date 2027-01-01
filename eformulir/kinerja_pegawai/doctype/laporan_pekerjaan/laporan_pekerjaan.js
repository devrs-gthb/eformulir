// Copyright (c) 2027, Instalasi Rawat Jalan and contributors
// For license information, please see license.txt

const KP_IMPOR_EXCEL =
	"eformulir.kinerja_pegawai.doctype.laporan_pekerjaan.laporan_pekerjaan.impor_excel";

frappe.ui.form.on("Laporan Pekerjaan", {
	refresh(frm) {
		frm.add_custom_button(__("Impor Excel"), () => buka_impor(frm));
	},
	dokter(frm) {
		isi_nama(frm, "dokter", "nama_dokter");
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

function buka_impor(frm) {
	new frappe.ui.FileUploader({
		dialog_title: __("Impor Excel Waktu Tunggu"),
		allow_multiple: false,
		restrictions: { allowed_file_types: [".xlsx"] },
		on_success: function (berkas) {
			frappe.call({
				method: KP_IMPOR_EXCEL,
				args: {
					file_url: berkas.file_url,
					name: frm.is_new() ? undefined : frm.doc.name,
				},
				freeze: true,
				freeze_message: __("Mengimpor Excel..."),
				callback: function (r) {
					const d = r.message || {};
					frappe.msgprint({
						title: __("Hasil impor Excel"),
						message: pesan_impor(d),
						indicator: "green",
					});
					if (d.name && d.name !== frm.doc.name) {
						frappe.set_route("Form", "Laporan Pekerjaan", d.name);
					} else {
						frm.reload_doc();
					}
				},
			});
		},
	});
}

function pesan_impor(d) {
	const esc = frappe.utils.escape_html;
	const r = d.rincian || {};
	let pesan = __("Dokumen: <b>{0}</b><br>Dokter: <b>{1}</b><br>Tanggal: <b>{2}</b>", [
		esc(d.name || ""),
		esc(d.dokter || ""),
		esc(frappe.datetime.str_to_user(d.tanggal || "")),
	]);
	pesan += "<br><br>" + __("Baris masuk: <b>{0}</b><br>Baris dilewati: <b>{1}</b>", [
		d.masuk || 0,
		d.dilewati || 0,
	]);
	pesan +=
		"<br><br>" +
		__("Rincian baris dilewati") +
		":<br>" +
		__("baris ringkasan tanpa No RM: {0}", [r.ringkasan_tanpa_rm || 0]) +
		"<br>" +
		__("dokter bukan dokter baris pertama: {0}", [r.beda_dokter || 0]) +
		"<br>" +
		__("tanggal berbeda: {0}", [r.beda_tanggal || 0]) +
		"<br>" +
		__("pasien ganda: {0}", [r.ganda || 0]) +
		"<br>" +
		__("Waktu Daftar tidak terbaca: {0}", [r.tanpa_waktu_daftar || 0]);
	if (d.berkas_dihapus) {
		pesan +=
			"<br><br>" +
			__("Berkas Excel sudah dihapus otomatis setelah data tercopy ke daftar pasien.");
	}
	return pesan;
}
