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
	const icon = (name, size = "md") => frappe.utils.icon(name, size);

	const tanggal = page.add_field({
		fieldname: "tanggal",
		label: __("Tanggal Pelayanan"),
		fieldtype: "Date",
		default: frappe.datetime.get_today(),
		change: () => load(),
	});
	page.set_primary_action(__("Impor Excel"), () => imporExcel(), "upload");
	page.set_secondary_action(__("Muat ulang"), () => load(), "refresh");
	page.add_menu_item(__("Hari Sebelumnya"), () => geserTanggal(-1));
	page.add_menu_item(__("Hari Berikutnya"), () => geserTanggal(1));
	page.add_menu_item(__("Monitoring Pelaporan"), () =>
		frappe.set_route("monitoring-pelaporan")
	);
	page.add_menu_item(__("Daftar Laporan Pekerjaan"), () =>
		frappe.set_route("List", "Laporan Pekerjaan")
	);
	page.add_menu_item(__("Tambah Laporan Pekerjaan"), () =>
		frappe.new_doc("Laporan Pekerjaan")
	);

	const css = `
	<style>
	.kp-dash{
		--kp-green:#15803d; --kp-green-bg:rgba(21,128,61,.12);
		--kp-amber:#b45309; --kp-amber-bg:rgba(180,83,9,.12);
		--kp-red:#b91c1c; --kp-red-bg:rgba(185,28,28,.10);
		--kp-blue:#1d4ed8; --kp-blue-bg:rgba(29,78,216,.10);
		--kp-gray:#475569; --kp-gray-bg:rgba(100,116,139,.12);
		padding:var(--padding-sm) var(--padding-md) var(--padding-lg); color:var(--text-color);
	}
	.kp-dash *{box-sizing:border-box}
	.kp-dash .kp-topbar{display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;margin-bottom:14px}
	.kp-dash .kp-title{font-size:15px;font-weight:600;color:var(--text-color)}
	.kp-dash .kp-subtitle{font-size:12px;color:var(--text-muted);margin-top:2px}
	.kp-dash .kp-metrics{display:grid;grid-template-columns:repeat(auto-fit,minmax(210px,1fr));gap:14px;margin-bottom:16px}
	.kp-dash .kp-metric{display:flex;align-items:center;gap:14px;background:var(--card-bg);border:1px solid var(--border-color);border-radius:14px;padding:16px 18px;box-shadow:0 1px 2px rgba(15,23,42,.04)}
	.kp-dash .kp-metric-icon{width:44px;height:44px;flex:0 0 44px;border-radius:12px;display:flex;align-items:center;justify-content:center;background:var(--kp-gray-bg);color:var(--kp-gray)}
	.kp-dash .kp-metric-icon svg{width:22px;height:22px}
	.kp-dash .kp-metric .v{font-size:28px;font-weight:700;line-height:1.1;font-variant-numeric:tabular-nums}
	.kp-dash .kp-metric .l{font-size:13px;color:var(--text-muted);margin-top:3px}
	.kp-dash .kp-metric.hijau .kp-metric-icon{background:var(--kp-green-bg);color:var(--kp-green)}
	.kp-dash .kp-metric.merah .kp-metric-icon{background:var(--kp-red-bg);color:var(--kp-red)}
	.kp-dash .kp-metric.merah .v{color:var(--kp-red)}
	.kp-dash .kp-metric.biru .kp-metric-icon{background:var(--kp-blue-bg);color:var(--kp-blue)}
	.kp-dash .kp-card{background:var(--card-bg);border:1px solid var(--border-color);border-radius:14px;padding:18px;margin-bottom:16px;box-shadow:0 1px 2px rgba(15,23,42,.04)}
	.kp-dash .kp-card-head{display:flex;align-items:center;justify-content:space-between;gap:10px;margin-bottom:14px}
	.kp-dash .kp-card h2{margin:0;font-size:15px;font-weight:600}
	.kp-dash .kp-card h2 .kp-hint{font-weight:400;color:var(--text-muted);font-size:12px;margin-left:6px}
	.kp-dash .kp-baris{display:grid;grid-template-columns:160px 1fr 52px;gap:12px;align-items:center;margin-bottom:12px;font-size:13px}
	.kp-dash .kp-baris:last-child{margin-bottom:0}
	.kp-dash .kp-baris .kp-track{background:var(--control-bg,#e5e7eb);border-radius:999px;height:10px;overflow:hidden}
	.kp-dash .kp-track i{display:block;height:100%;background:linear-gradient(90deg,#0f766e,#22c55e);border-radius:999px;transition:width .35s ease}
	.kp-dash .kp-baris .kp-pct{text-align:right;font-variant-numeric:tabular-nums;font-weight:600;color:var(--text-color)}
	.kp-dash .kp-table-wrap{overflow-x:auto;border:1px solid var(--border-color);border-radius:10px}
	.kp-dash table.kp-t{width:100%;border-collapse:collapse;font-size:13px}
	.kp-dash .kp-t th{padding:10px 12px;background:var(--subtle-fg,rgba(100,116,139,.06));border-bottom:1px solid var(--border-color);text-align:left;color:var(--text-muted);font-weight:600;font-size:12px;text-transform:uppercase;letter-spacing:.02em;white-space:nowrap}
	.kp-dash .kp-t td{padding:11px 12px;border-bottom:1px solid var(--border-color);vertical-align:middle}
	.kp-dash .kp-t tbody tr:last-child td{border-bottom:0}
	.kp-dash .kp-t tr[data-name]{cursor:pointer;transition:background .15s ease}
	.kp-dash .kp-t tr[data-name]:hover td{background:var(--control-bg,rgba(100,116,139,.08))}
	.kp-dash .kp-nama{font-weight:600}
	.kp-dash .kp-kecil{font-size:12px;color:var(--text-muted)}
	.kp-dash .kp-badge{display:inline-block;padding:2px 9px;border-radius:999px;font-size:12px;font-weight:600;white-space:nowrap}
	.kp-dash .kp-badge.merah{background:var(--kp-red-bg);color:var(--kp-red)}
	.kp-dash .kp-badge.abu{background:var(--kp-gray-bg);color:var(--kp-gray)}
	.kp-dash .kp-sla{font-variant-numeric:tabular-nums;font-weight:600;white-space:nowrap}
	.kp-dash .kp-kosong{padding:34px 12px;text-align:center;color:var(--text-muted);font-size:13px;display:flex;flex-direction:column;align-items:center;gap:8px}
	.kp-dash .kp-kosong svg{width:28px;height:28px;opacity:.5}
	@media (max-width:640px){.kp-dash .kp-baris{grid-template-columns:120px 1fr 44px}}
	</style>`;

	const $root = $(`<div class="kp-dash">${css}<div class="kp-content"></div></div>`).appendTo(page.main);
	const $content = $root.find(".kp-content");

	const metric = (iconName, label, value, tone) => `
		<div class="kp-metric ${tone || ""}">
			<div class="kp-metric-icon">${icon(iconName)}</div>
			<div>
				<div class="v">${value}</div>
				<div class="l">${label}</div>
			</div>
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
			return `<div class="kp-kosong">
				${icon("circle-check")}
				<div>${__("Tidak ada pekerjaan yang perlu ditindaklanjuti.")}</div>
			</div>`;
		}
		const body = rows
			.map(
				(r) => `<tr data-name="${esc(r.name)}">
					<td><div class="kp-nama">${esc(r.pasien || "")}</div><div class="kp-kecil">RM: ${esc(r.no_rm || "-")}</div></td>
					<td>${esc(r.dokter || "-")}</td>
					<td>${esc(r.kekurangan || "-")}</td>
					<td>${esc(r.petugas || "-")}</td>
					<td><span class="kp-badge ${r.lewat_sla ? "merah" : "abu"}">${esc(r.batas_sla || "-")}</span></td>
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
						<th>${__("SLA Maksimal")}</th>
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
		const total = Number(r.pasien_hari_ini) || 0;
		const selesai = Number(r.pekerjaan_selesai) || 0;
		const pctSelesai = total ? Math.round((selesai * 100) / total) : 0;

		$content.html(`
			<div class="kp-topbar">
				<div>
					<div class="kp-title">${__("Ringkasan Pelayanan")}</div>
					<div class="kp-subtitle">${__("Tanggal")} ${esc(frappe.datetime.str_to_user(tanggal.get_value() || ""))}</div>
				</div>
			</div>
			<div class="kp-metrics">
				${metric("users", __("Pasien hari ini"), total, "biru")}
				${metric("circle-check", __("Pekerjaan selesai"), selesai, "hijau")}
				${metric("clock", __("Belum selesai"), r.belum_selesai || 0)}
				${metric("triangle-alert", __("Lewat SLA"), r.lewat_sla || 0, r.lewat_sla ? "merah" : "")}
			</div>
			<div class="kp-card">
				<div class="kp-card-head">
					<h2>${__("Kelengkapan hari ini")}<span class="kp-hint">${__("Progres pekerjaan selesai")} ${pctSelesai}%</span></h2>
				</div>
				${progress(__("ERM lengkap"), k.erm)}
				${progress(__("Billing selesai"), k.billing)}
				${progress(__("Bukti tindakan"), k.bukti_tindakan)}
			</div>
			<div class="kp-card">
				<div class="kp-card-head">
					<h2>${__("Perlu tindak lanjut")}<span class="kp-hint">${rows.length} ${__("pasien")}</span></h2>
				</div>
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

	function geserTanggal(selisih) {
		const sekarang = frappe.datetime.str_to_obj(tanggal.get_value() || frappe.datetime.get_today());
		const baru = frappe.datetime.add_days(sekarang, selisih);
		tanggal.set_value(frappe.datetime.obj_to_str(baru));
		load();
	}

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
		if (d.sudah_submit) {
			pesan +=
				"<br><br>" +
				__("Dokumen sudah di-submit; semua baris pasien sudah ada sehingga tidak ada perubahan.");
		}
		return pesan;
	}

	$root.on("click", "tr[data-name]", function () {
		frappe.set_route("Form", "Laporan Pekerjaan", $(this).data("name"));
	});

	load();
};
