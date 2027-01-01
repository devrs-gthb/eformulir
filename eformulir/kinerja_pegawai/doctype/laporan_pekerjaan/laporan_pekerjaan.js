// Copyright (c) 2027, Instalasi Rawat Jalan and contributors
// For license information, please see license.txt

const KP_IMPOR_EXCEL =
	"eformulir.kinerja_pegawai.doctype.laporan_pekerjaan.laporan_pekerjaan.impor_excel";
const KP_BUKTI_LENGKAP = ["Ya", "Tidak Ada Tindakan"];

frappe.ui.form.on("Laporan Pekerjaan", {
	setup(frm) {
		atur_formatter_pasien();
		atur_gaya_form();
	},
	refresh(frm) {
		frm.add_custom_button(__("Impor Excel"), () => buka_impor(frm));
		atur_formatter_pasien();
		atur_gaya_form();
		atur_lebar_form(frm);
		atur_opsi_pasien_logbook(frm);
		atur_petugas_logbook(frm);
	},
});

function hitung_baris_checklist(frm, cdt, cdn) {
	const row = locals[cdt][cdn];
	const kurang = [];
	if (row.erm !== "Lengkap") kurang.push("ERM");
	if (row.billing !== "Sudah") kurang.push("Billing");
	if (!KP_BUKTI_LENGKAP.includes(row.bukti_tindakan)) kurang.push("bukti");

	let status = "Belum Dikerjakan";
	if (!kurang.length) {
		status = "Selesai";
	} else if (
		[row.erm, row.billing, row.bukti_tindakan].some((v) => v && v !== "Belum Diperiksa")
	) {
		status = "Dalam Proses";
	}
	frappe.model.set_value(cdt, cdn, "kekurangan", kurang.join(", "));
	frappe.model.set_value(cdt, cdn, "status", status);
}

frappe.ui.form.on("Laporan Pekerjaan Pasien", {
	erm: hitung_baris_checklist,
	billing: hitung_baris_checklist,
	bukti_tindakan: hitung_baris_checklist,
	no_rm(frm) {
		atur_opsi_pasien_logbook(frm);
	},
	nama_pasien(frm) {
		atur_opsi_pasien_logbook(frm);
	},
	pasien_add(frm) {
		atur_opsi_pasien_logbook(frm);
	},
	pasien_delete(frm) {
		atur_opsi_pasien_logbook(frm);
	},
});

const KP_FIELDS_PASIEN_BERWARNA = ["erm", "billing", "bukti_tindakan"];

function atur_gaya_form() {
	if (document.getElementById("kp-form-style")) return;
	$(`<style id="kp-form-style">
		.kp-belum-periksa {
			display: inline-block;
			padding: 1px 6px;
			border-radius: 10px;
			background: #fde68a;
			color: #7c2d12;
			font-size: 12px;
			font-weight: 600;
			white-space: nowrap;
		}
	</style>`).appendTo(document.head);
}

function atur_formatter_pasien() {
	const fields = frappe.meta.docfield_map["Laporan Pekerjaan Pasien"];
	if (!fields) return;
	KP_FIELDS_PASIEN_BERWARNA.forEach((fieldname) => {
		const df = fields[fieldname];
		if (!df) return;
		df.formatter = (value) => {
			if (!value) return "";
			const teks = frappe.utils.escape_html(__(value));
			if (value === "Belum Diperiksa") {
				return `<span class="kp-belum-periksa">${teks}</span>`;
			}
			return teks;
		};
	});
}

function atur_lebar_form(frm) {
	const wrapper = frm.page && frm.page.wrapper && frm.page.wrapper.get(0);
	if (wrapper) wrapper.style.setProperty("--page-max-width", "100%");
}

function opsi_unik(values) {
	return [...new Set(values.filter((v) => v))].join("\n");
}

function atur_opsi_pasien_logbook(frm) {
	const tabel = frm.fields_dict.logbook_tenaga_kesehatan;
	if (!tabel || !tabel.grid) return;

	const pasien = frm.doc.pasien || [];
	const opsi_rm = opsi_unik(pasien.map((p) => (p.no_rm || "").trim()));
	try {
		tabel.grid.update_docfield_property("no_rm", "options", opsi_rm);
	} catch (e) {
		console.warn("Gagal memperbarui opsi pasien logbook:", e);
	}
	frm.refresh_field("logbook_tenaga_kesehatan");
}

function daftar_nama_petugas(frm) {
	const daftar = (frm.doc.petugas || [])
		.map((p) => (p.nama || p.employee || "").trim())
		.filter((v) => v);
	return [...new Set(daftar)];
}

function atur_petugas_logbook(frm) {
	const tabel = frm.fields_dict.logbook_tenaga_kesehatan;
	if (!tabel || !tabel.grid) return;

	const daftar = daftar_nama_petugas(frm);
	try {
		tabel.grid.update_docfield_property("petugas", "options", opsi_unik(daftar));
	} catch (e) {
		console.warn("Gagal memperbarui opsi petugas logbook:", e);
	}
	(frm.doc.logbook_tenaga_kesehatan || []).forEach((row) => {
		const nilai = (row.petugas || "").trim();
		if (daftar.length && (!nilai || !daftar.includes(nilai))) {
			frappe.model.set_value(row.doctype, row.name, "petugas", daftar[0]);
		}
	});
	frm.refresh_field("logbook_tenaga_kesehatan");
}

frappe.ui.form.on("Laporan Petugas", {
	employee(frm) {
		atur_petugas_logbook(frm);
	},
	nama(frm) {
		atur_petugas_logbook(frm);
	},
	petugas_add(frm) {
		atur_petugas_logbook(frm);
	},
	petugas_delete(frm) {
		atur_petugas_logbook(frm);
	},
});

frappe.ui.form.on("Logbook Tenaga Kesehatan", {
	logbook_tenaga_kesehatan_add(frm) {
		atur_petugas_logbook(frm);
	},
	no_rm(frm, cdt, cdn) {
		const row = locals[cdt][cdn];
		const cocok = (frm.doc.pasien || []).find(
			(p) => (p.no_rm || "").trim() === (row.no_rm || "").trim()
		);
		const nama = cocok ? cocok.nama_pasien || "" : "";
		if ((row.nama_pasien || "") !== nama) {
			frappe.model.set_value(cdt, cdn, "nama_pasien", nama);
		}
	},
});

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
