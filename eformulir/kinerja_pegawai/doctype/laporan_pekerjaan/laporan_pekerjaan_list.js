// Copyright (c) 2027, Instalasi Rawat Jalan and contributors
// For license information, please see license.txt

const KP_LIST_TONE = {
	"Dalam SLA": "hijau",
	Selesai: "hijau",
	Valid: "hijau",
	"Melewati SLA": "merah",
	"Perlu Perbaikan": "merah",
	Dikembalikan: "merah",
	"Dalam Proses": "kuning",
	"Belum Dikerjakan": "abu",
	"Belum Dimulai": "abu",
	"Belum Diverifikasi": "abu",
};

function pastikan_gaya_list() {
	if (document.getElementById("kp-list-style")) return;
	$(`<style id="kp-list-style">
		.kp-list-badge {
			display: inline-flex;
			align-items: center;
			padding: 1px 8px;
			border-radius: 999px;
			font-size: 11px;
			font-weight: 600;
			line-height: 1.6;
			white-space: nowrap;
		}
		.kp-list-badge.kp-hijau { background: rgba(21,128,61,.14); color: #15803d; }
		.kp-list-badge.kp-kuning { background: rgba(180,83,9,.14); color: #b45309; }
		.kp-list-badge.kp-merah { background: rgba(185,28,28,.12); color: #b91c1c; }
		.kp-list-badge.kp-abu { background: rgba(100,116,139,.14); color: #475569; }
	</style>`).appendTo(document.head);
}

function badge_list(value, judul) {
	const teks = frappe.utils.escape_html(__(value || "-"));
	const kelas = KP_LIST_TONE[value] || "abu";
	const title = frappe.utils.escape_html(judul || __(value || "-"));
	return `<span class="kp-list-badge kp-${kelas}" title="${title}">${teks}</span>`;
}

function waktu_ke_user(nilai) {
	if (!nilai) return "";
	return frappe.datetime.convert_to_user_tz(cstr(nilai).split(".")[0]);
}

function status_sla_terkini(doc) {
	if (!doc.batas_sla) return "Belum Dimulai";
	if (cint(doc.docstatus) === 2) return doc.status_sla || "Belum Dimulai";
	const batas = waktu_ke_user(doc.batas_sla);
	let acuan = frappe.datetime.now_datetime();
	if (cint(doc.docstatus) === 1) {
		const submit = doc.waktu_submit || doc.modified;
		if (submit) acuan = waktu_ke_user(submit);
	}
	return acuan <= batas ? "Dalam SLA" : "Melewati SLA";
}

frappe.listview_settings["Laporan Pekerjaan"] = {
	add_fields: ["batas_sla", "waktu_submit", "modified"],
	onload() {
		pastikan_gaya_list();
	},
	formatters: {
		batas_sla(value) {
			if (!value) return `<span class="text-muted">-</span>`;
			return frappe.utils.escape_html(frappe.datetime.str_to_user(value));
		},
		status_sla(value, df, doc) {
			pastikan_gaya_list();
			const status = status_sla_terkini(doc);
			if (!doc.batas_sla) return badge_list(status);
			const batas = frappe.datetime.str_to_user(doc.batas_sla);
			return badge_list(
				status,
				`${__(status)} — ${__("Waktu SLA Penyelesaian Maksimal")}: ${batas}`
			);
		},
		status_pekerjaan(value) {
			pastikan_gaya_list();
			return badge_list(value);
		},
		status_verifikasi(value) {
			pastikan_gaya_list();
			return badge_list(value);
		},
	},
};
