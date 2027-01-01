frappe.pages["dasbor-kinerja-pegawai"].on_page_load = function (wrapper) {
	const page = frappe.ui.make_app_page({
		parent: wrapper,
		title: __("Dasbor Kinerja Pegawai"),
		single_column: true,
	});
	const METHOD = "eformulir.kinerja_pegawai.page.dasbor_kinerja_pegawai.dasbor_kinerja_pegawai.";
	const METHOD_IMPOR =
		"eformulir.kinerja_pegawai.doctype.laporan_pekerjaan.laporan_pekerjaan.impor_excel";
	const esc = frappe.utils.escape_html;

	const tanggal = page.add_field({
		fieldname: "tanggal",
		label: __("Tanggal Pelayanan"),
		fieldtype: "Date",
		default: frappe.datetime.get_today(),
		change: () => load(),
	});
	page.set_primary_action(__("Impor Excel"), () => imporExcel(), "upload");
	page.set_secondary_action(__("Muat ulang"), () => load(), "refresh");
	page.add_menu_item(__("Daftar Laporan Pekerjaan"), () => frappe.set_route("List", "Laporan Pekerjaan"));
	page.add_menu_item(__("Tambah Laporan Pekerjaan"), () => frappe.new_doc("Laporan Pekerjaan"));

	const css = `
	<style>
	.kp-dash{padding:6px 4px 28px;color:var(--text-color)}
	.kp-dash .kp-metrics{display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:12px;margin-bottom:14px}
	.kp-dash .kp-metric{background:var(--card-bg);border:1px solid var(--border-color);border-radius:10px;padding:14px 16px}
	.kp-dash .kp-metric .v{font-size:26px;font-weight:700;line-height:1.2}
	.kp-dash .kp-metric .l{font-size:13px;color:var(--text-muted);margin-top:2px}
	.kp-dash .kp-metric.merah .v{color:var(--red-600)}
	.kp-dash .kp-card{background:var(--card-bg);border:1px solid var(--border-color);border-radius:10px;padding:16px;margin-bottom:14px}
	.kp-dash .kp-card h2{margin:0 0 12px;font-size:16px;font-weight:600}
	.kp-dash .kp-baris{display:grid;grid-template-columns:170px 1fr 46px;gap:10px;align-items:center;margin-bottom:10px;font-size:13px}
	.kp-dash .kp-baris:last-child{margin-bottom:0}
	.kp-dash .kp-baris .kp-pct{text-align:right;font-variant-numeric:tabular-nums;color:var(--text-muted)}
	.kp-dash .kp-track{background:var(--control-bg,#e3e8ec);border-radius:4px;height:18px;overflow:hidden}
	.kp-dash .kp-track i{display:block;height:100%;background:#17594a;border-radius:4px}
	.kp-dash .kp-table-wrap{overflow-x:auto}
	.kp-dash table.kp-t{width:100%;border-collapse:collapse;font-size:13px}
	.kp-dash .kp-t th{padding:9px 10px;border-bottom:1px solid var(--border-color);text-align:left;color:var(--text-muted);font-weight:500;white-space:nowrap}
	.kp-dash .kp-t td{padding:9px 10px;border-bottom:1px solid var(--border-color);vertical-align:middle}
	.kp-dash .kp-t tr[data-name]{cursor:pointer}
	.kp-dash .kp-t tr[data-name]:hover td{background:var(--control-bg)}
	.kp-dash .kp-nama{font-weight:600}
	.kp-dash .kp-kecil{font-size:12px;color:var(--text-muted)}
	.kp-dash .kp-sla{font-variant-numeric:tabular-nums;font-weight:600;white-space:nowrap}
	.kp-dash .kp-sla.lewat{color:var(--red-600)}
	.kp-dash .kp-kosong{padding:26px 8px;text-align:center;color:var(--text-muted);font-size:13px}
	@media (max-width:600px){.kp-dash .kp-baris{grid-template-columns:120px 1fr 40px}}
	</style>`;

	const $root = $(`<div class="kp-dash">${css}<div class="kp-content"></div></div>`).appendTo(page.main);
	const $content = $root.find(".kp-content");

	const metric = (label, value, tone) => `
		<div class="kp-metric ${tone || ""}">
			<div class="v">${value}</div>
			<div class="l">${label}</div>
		</div>`;

	const progress = (label, pct) => {
		const nilai = Math.max(0, Math.min(100, Number(pct) || 0));
		return `<div class="kp-baris">
			<span>${label}</span>
			<span class="kp-track"><i style="width:${nilai}%"></i></span>
			<span class="kp-pct">${nilai}%</span>
		</div>`;
	};

	function renderTindakLanjut(rows) {
		if (!rows.length) {
			return `<div class="kp-kosong">${__("Tidak ada pekerjaan yang perlu ditindaklanjuti.")}</div>`;
		}
		const body = rows
			.map(
				(r) => `<tr data-name="${esc(r.name)}">
					<td><div class="kp-nama">${esc(r.pasien || "")}</div><div class="kp-kecil">RM: ${esc(r.no_rm || "-")}</div></td>
					<td>${esc(r.dokter || "-")}</td>
					<td>${esc(r.kekurangan || "-")}</td>
					<td>${esc(r.petugas || "-")}</td>
					<td class="kp-sla ${r.lewat_sla ? "lewat" : ""}">${esc(r.batas_sla || "-")}</td>
				</tr>`
			)
			.join("");
		return `<div class="kp-table-wrap">
			<table class="kp-t">
				<thead>
					<tr>
						<th>${__("Pasien")}</th>
						<th>${__("Dokter")}</th>
						<th>${__("Kekurangan")}</th>
						<th>${__("Petugas")}</th>
						<th>${__("Batas SLA")}</th>
					</tr>
				</thead>
				<tbody>${body}</tbody>
			</table>
		</div>`;
	}

	function render(d) {
		const r = d.ringkasan || {};
		const k = d.kelengkapan || {};
		const rows = d.perlu_tindak_lanjut || [];

		$content.html(`
			<div class="kp-metrics">
				${metric(__("Pasien hari ini"), r.pasien_hari_ini || 0)}
				${metric(__("Pekerjaan selesai"), r.pekerjaan_selesai || 0)}
				${metric(__("Belum selesai"), r.belum_selesai || 0)}
				${metric(__("Lewat SLA"), r.lewat_sla || 0, r.lewat_sla ? "merah" : "")}
			</div>
			<div class="kp-card">
				<h2>${__("Kelengkapan hari ini")}</h2>
				${progress(__("ERM lengkap"), k.erm)}
				${progress(__("Billing selesai"), k.billing)}
				${progress(__("Bukti tindakan"), k.bukti_tindakan)}
			</div>
			<div class="kp-card">
				<h2>${__("Perlu tindak lanjut")}</h2>
				${renderTindakLanjut(rows)}
			</div>`);
	}

	const load = frappe.utils.debounce(function () {
		$content.html(`<div class="kp-kosong">${__("Memuat data...")}</div>`);
		frappe.call({
			method: METHOD + "get_dasbor",
			args: { tanggal: tanggal.get_value() },
			callback: (res) => render(res.message || {}),
		});
	}, 200);

	function imporExcel() {
		new frappe.ui.FileUploader({
			dialog_title: __("Impor Excel Waktu Tunggu"),
			allow_multiple: false,
			restrictions: { allowed_file_types: [".xlsx"] },
			on_success: (berkas) => kirimImpor(berkas.file_url),
		});
	}

	function kirimImpor(file_url) {
		frappe.call({
			method: METHOD_IMPOR,
			args: { file_url: file_url },
			freeze: true,
			freeze_message: __("Mengimpor Excel..."),
			callback: (res) => {
				const d = res.message || {};
				if (d.tanggal) {
					tanggal.set_value(d.tanggal);
				}
				frappe.msgprint({
					title: __("Hasil impor Excel"),
					message: pesanImpor(d),
					indicator: "green",
				});
				load();
			},
		});
	}

	function pesanImpor(d) {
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

	$root.on("click", "tr[data-name]", function () {
		frappe.set_route("Form", "Laporan Pekerjaan", $(this).data("name"));
	});

	load();
};
