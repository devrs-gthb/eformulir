// Copyright (c) 2027, Instalasi Rawat Jalan and contributors
// For license information, please see license.txt

const KP_IMPOR_EXCEL =
	"eformulir.kinerja_pegawai.doctype.laporan_pekerjaan.laporan_pekerjaan.impor_excel";
const KP_BUKTI_LENGKAP = ["Ya", "Tidak Ada Tindakan"];
const KP_TONE = {
	Lengkap: "hijau",
	Sudah: "hijau",
	Ya: "hijau",
	"Tidak Ada Tindakan": "hijau",
	Selesai: "hijau",
	"Dalam SLA": "hijau",
	Valid: "hijau",
	"Tidak Lengkap": "merah",
	Belum: "merah",
	Tidak: "merah",
	"Melewati SLA": "merah",
	"Perlu Perbaikan": "merah",
	Dikembalikan: "merah",
	"Belum Diperiksa": "kuning",
	"Dalam Proses": "kuning",
	"Belum Dikerjakan": "abu",
	"Belum Dimulai": "abu",
	"Belum Diverifikasi": "abu",
};

frappe.ui.form.on("Laporan Pekerjaan", {
	setup(frm) {
		atur_formatter_pasien();
		atur_formatter_induk();
		atur_gaya_form();
	},
	refresh(frm) {
		frm.add_custom_button(__("Impor Excel"), () => buka_impor(frm));
		tambah_menu_form(frm);
		atur_formatter_pasien();
		atur_formatter_induk();
		atur_gaya_form();
		atur_lebar_form(frm);
		atur_opsi_pasien_logbook(frm);
		atur_petugas_logbook(frm);
		atur_ringkasan_form(frm);
		refresh_tombol_submit(frm);
	},
	after_save(frm) {
		refresh_tombol_submit(frm);
	},
	before_submit(frm) {
		const ada = (frm.doc.petugas || []).some((p) => (p.employee || "").trim());
		if (!ada) {
			frappe.throw(__("Petugas wajib diisi minimal 1 orang sebelum dokumen di-submit."));
		}
	},
});

function badge_html(value, tone) {
	const teks = frappe.utils.escape_html(__(value));
	if (!value) return "";
	return `<span class="kp-badge kp-${tone || "abu"}">${teks}</span>`;
}

function formatter_badge(value) {
	if (!value) return "";
	return badge_html(value, KP_TONE[value] || "abu");
}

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
	setTimeout(() => atur_ringkasan_form(frm), 50);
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
		atur_ringkasan_form(frm);
	},
	pasien_delete(frm) {
		atur_opsi_pasien_logbook(frm);
		atur_ringkasan_form(frm);
	},
});

const KP_FIELDS_PASIEN_BERWARNA = ["erm", "billing", "bukti_tindakan", "status"];

function atur_gaya_form() {
	if (document.getElementById("kp-form-style")) return;
	$(`<style id="kp-form-style">
		.kp-badge {
			display: inline-block;
			padding: 1px 7px;
			border-radius: 999px;
			font-size: 12px;
			font-weight: 600;
			line-height: 1.5;
			white-space: nowrap;
		}
		.kp-badge.kp-hijau { background: rgba(21,128,61,.14); color: #15803d; }
		.kp-badge.kp-kuning { background: rgba(180,83,9,.14); color: #b45309; }
		.kp-badge.kp-merah { background: rgba(185,28,28,.12); color: #b91c1c; }
		.kp-badge.kp-abu { background: rgba(100,116,139,.14); color: #475569; }
		.kp-badge.kp-biru { background: rgba(29,78,216,.12); color: #1d4ed8; }
		.kp-teks-merah { color: #b91c1c; font-weight: 600; font-size: 12px; }
		.kp-form-summary {
			margin: 14px 16px 4px;
			padding: 14px 16px;
			background: var(--card-bg);
			border: 1px solid var(--border-color);
			border-radius: 14px;
			box-shadow: 0 1px 2px rgba(15,23,42,.04);
			font-size: 13px;
		}
		.kp-form-summary .kp-summary-main {
			display: flex;
			align-items: center;
			justify-content: space-between;
			gap: 10px;
			flex-wrap: wrap;
			margin-bottom: 12px;
		}
		.kp-form-summary .kp-summary-title {
			font-size: 14px;
			font-weight: 600;
		}
		.kp-form-summary .kp-summary-badges {
			display: flex;
			gap: 6px;
			flex-wrap: wrap;
		}
		.kp-form-summary .kp-summary-stats {
			display: grid;
			grid-template-columns: repeat(auto-fit, minmax(130px, 1fr));
			gap: 10px;
			margin-bottom: 12px;
		}
		.kp-form-summary .kp-sstat {
			display: flex;
			align-items: center;
			gap: 10px;
			padding: 8px 10px;
			border: 1px solid var(--border-color);
			border-radius: 10px;
			background: var(--subtle-fg, rgba(100,116,139,.04));
		}
		.kp-form-summary .kp-sstat-icon {
			width: 32px;
			height: 32px;
			flex: 0 0 32px;
			border-radius: 9px;
			display: flex;
			align-items: center;
			justify-content: center;
			background: rgba(29,78,216,.10);
			color: #1d4ed8;
		}
		.kp-form-summary .kp-sstat-icon svg { width: 17px; height: 17px; }
		.kp-form-summary .kp-sstat.hijau .kp-sstat-icon { background: rgba(21,128,61,.14); color: #15803d; }
		.kp-form-summary .kp-sstat.merah .kp-sstat-icon { background: rgba(185,28,28,.12); color: #b91c1c; }
		.kp-form-summary .kp-sstat b {
			display: block;
			font-size: 18px;
			font-weight: 700;
			line-height: 1.1;
			font-variant-numeric: tabular-nums;
		}
		.kp-form-summary .kp-sstat span {
			display: block;
			font-size: 12px;
			color: var(--text-muted);
			margin-top: 2px;
		}
		.kp-form-summary .kp-summary-progress {
			display: flex;
			align-items: center;
			gap: 10px;
			font-size: 12px;
			color: var(--text-muted);
		}
		.kp-form-summary .kp-summary-progress .track {
			flex: 1;
			height: 8px;
			border-radius: 999px;
			background: var(--control-bg, #e5e7eb);
			overflow: hidden;
		}
		.kp-form-summary .kp-summary-progress .track i {
			display: block;
			height: 100%;
			background: linear-gradient(90deg, #0f766e, #22c55e);
			border-radius: 999px;
		}
		.kp-form-summary .kp-summary-hint {
			margin-top: 8px;
			font-size: 12px;
			color: var(--text-muted);
		}
	</style>`).appendTo(document.head);
}

function atur_formatter_pasien() {
	const fields = frappe.meta.docfield_map["Laporan Pekerjaan Pasien"];
	if (!fields) return;
	KP_FIELDS_PASIEN_BERWARNA.forEach((fieldname) => {
		const df = fields[fieldname];
		if (!df) return;
		df.formatter = formatter_badge;
	});
	const kekurangan = fields.kekurangan;
	if (kekurangan) {
		kekurangan.formatter = (value) => {
			if (!value) return `<span class="text-muted">-</span>`;
			return `<span class="kp-teks-merah">${frappe.utils.escape_html(__(value))}</span>`;
		};
	}
}

function atur_formatter_induk() {
	["status_pekerjaan", "status_sla"].forEach((fieldname) => {
		const df = frappe.meta.get_docfield("Laporan Pekerjaan", fieldname);
		if (df) df.formatter = formatter_badge;
	});
}

function atur_lebar_form(frm) {
	const wrapper = frm.page && frm.page.wrapper && frm.page.wrapper.get(0);
	if (!wrapper) return;
	wrapper.style.setProperty("--page-max-width", "100%");
	wrapper.classList.add("kp-form");
}

function refresh_tombol_submit(frm) {
	setTimeout(() => atur_tombol_submit(frm), 0);
}

function atur_tombol_submit(frm) {
	if (!frm.page || frm.doc.docstatus !== 0) return;
	const tombol = frm.page.btn_primary;
	if (!tombol || !tombol.length) return;
	const status = frm.toolbar && frm.toolbar.current_status;
	if (status === "Save") {
		tombol.prop("disabled", false).removeAttr("title");
		return;
	}
	if (status !== "Submit") return;
	const adaPetugas = (frm.doc.petugas || []).some((p) => (p.employee || "").trim());
	tombol.prop("disabled", !adaPetugas);
	if (adaPetugas) tombol.removeAttr("title");
	else tombol.attr("title", __("Isi minimal 1 Petugas terlebih dahulu"));
}

function tambah_menu_form(frm) {
	if (!frm.page || frm.__kp_menu_added) return;
	frm.__kp_menu_added = true;
	frm.page.add_menu_item(__("Monitoring Pelaporan"), () =>
		frappe.set_route("monitoring-pelaporan")
	);
	frm.page.add_menu_item(__("Dasbor Kinerja Pegawai"), () =>
		frappe.set_route("desk", "kinerja-pegawai")
	);
}

function hitung_ringkasan_pasien(frm) {
	const pasien = frm.doc.pasien || [];
	const selesai = pasien.filter(
		(b) =>
			b.erm === "Lengkap" &&
			b.billing === "Sudah" &&
			KP_BUKTI_LENGKAP.includes(b.bukti_tindakan)
	).length;
	const total = pasien.length;
	return {
		total,
		selesai,
		belum: total - selesai,
		pct: total ? Math.round((selesai * 100) / total) : 0,
	};
}

function atur_ringkasan_form(frm) {
	const pageEl = frm.layout && frm.layout.wrapper && frm.layout.wrapper.find(".form-page").get(0);
	if (!pageEl) return;
	let $box = $(pageEl).find(".kp-form-summary");
	if (!$box.length) {
		$box = $("<div class='kp-form-summary'></div>");
		const $first = $(pageEl).find(".form-section.visible-section").first();
		if ($first.length) $box.insertBefore($first);
		else $(pageEl).append($box);
	}
	const r = hitung_ringkasan_pasien(frm);
	const status = frm.doc.status_pekerjaan || "Belum Dikerjakan";
	const sla = frm.doc.status_sla || "Belum Dimulai";
	const petugas = (frm.doc.petugas || []).length;
	const icon = (name) => frappe.utils.icon(name, "sm");
	const batas = frm.doc.batas_sla ? frappe.datetime.str_to_user(frm.doc.batas_sla) : "-";

	$box.html(`
		<div class="kp-summary-main">
			<div class="kp-summary-title">${__("Ringkasan Laporan")}</div>
			<div class="kp-summary-badges">
				${badge_html(status, KP_TONE[status] || "abu")}
				${badge_html(__("SLA") + ": " + __(sla), KP_TONE[sla] || "abu")}
				${frm.doc.docstatus === 1 ? badge_html(__("Submitted"), "biru") : ""}
			</div>
		</div>
		<div class="kp-summary-stats">
			<div class="kp-sstat">
				<span class="kp-sstat-icon">${icon("users")}</span>
				<div><b>${r.total}</b><span>${__("Pasien")}</span></div>
			</div>
			<div class="kp-sstat hijau">
				<span class="kp-sstat-icon">${icon("circle-check")}</span>
				<div><b>${r.selesai}</b><span>${__("Selesai")}</span></div>
			</div>
			<div class="kp-sstat ${r.belum ? "merah" : ""}">
				<span class="kp-sstat-icon">${icon("clock")}</span>
				<div><b>${r.belum}</b><span>${__("Belum selesai")}</span></div>
			</div>
			<div class="kp-sstat">
				<span class="kp-sstat-icon">${icon("clipboard-check")}</span>
				<div><b>${petugas}</b><span>${__("Petugas")}</span></div>
			</div>
		</div>
		<div class="kp-summary-progress">
			<span>${__("Progres kelengkapan")}</span>
			<span class="track"><i style="width:${r.pct}%"></i></span>
			<b>${r.pct}%</b>
			<span>${__("Batas SLA")}: ${frappe.utils.escape_html(batas)}</span>
		</div>
		${r.total ? "" : `<div class="kp-summary-hint">${__("Belum ada pasien. Gunakan tombol Impor Excel atau tambah baris di Daftar Pasien.")}</div>`}
	`);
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
		atur_ringkasan_form(frm);
		refresh_tombol_submit(frm);
	},
	nama(frm) {
		atur_petugas_logbook(frm);
		atur_ringkasan_form(frm);
		refresh_tombol_submit(frm);
	},
	petugas_add(frm) {
		atur_petugas_logbook(frm);
		atur_ringkasan_form(frm);
		refresh_tombol_submit(frm);
	},
	petugas_delete(frm) {
		atur_petugas_logbook(frm);
		atur_ringkasan_form(frm);
		refresh_tombol_submit(frm);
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
	if (d.sudah_submit) {
		pesan +=
			"<br><br>" +
			__("Dokumen sudah di-submit; semua baris pasien sudah ada sehingga tidak ada perubahan.");
	}
	return pesan;
}
