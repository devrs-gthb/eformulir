frappe.pages["monitoring-pelaporan"].on_page_load = function (wrapper) {
	const page = frappe.ui.make_app_page({
		parent: wrapper,
		title: __("Monitoring Pelaporan"),
		single_column: true,
	});
	const METHOD =
		"eformulir.kinerja_pegawai.page.monitoring_pelaporan.monitoring_pelaporan.";
	const esc = frappe.utils.escape_html;
	const icon = (name, size = "md") => frappe.utils.icon(name, size);

	let data = null;

	const tanggal = page.add_field({
		fieldname: "tanggal",
		label: __("Tanggal Pelayanan"),
		fieldtype: "Date",
		default: frappe.datetime.get_today(),
		change: () => load(),
	});
	const cari = page.add_field({
		fieldname: "cari",
		label: __("Cari Pegawai"),
		fieldtype: "Data",
		change: () => render(),
	});

	page.set_primary_action(__("Muat ulang"), () => load(), "refresh");
	page.add_menu_item(__("Hari Sebelumnya"), () => geser_tanggal(-1));
	page.add_menu_item(__("Hari Berikutnya"), () => geser_tanggal(1));
	page.add_menu_item(__("Hari Ini"), () => set_tanggal(frappe.datetime.get_today()));
	page.add_menu_item(__("Dasbor Kinerja Pegawai"), () =>
		frappe.set_route("desk", "kinerja-pegawai")
	);
	page.add_menu_item(__("Daftar Laporan Pekerjaan"), () =>
		frappe.set_route("List", "Laporan Pekerjaan")
	);

	const css = `
	<style>
	.kp-mon{
		--kp-green:#15803d; --kp-green-bg:rgba(21,128,61,.12);
		--kp-amber:#b45309; --kp-amber-bg:rgba(180,83,9,.12);
		--kp-red:#b91c1c; --kp-red-bg:rgba(185,28,28,.10);
		--kp-blue:#1d4ed8; --kp-blue-bg:rgba(29,78,216,.10);
		--kp-gray:#475569; --kp-gray-bg:rgba(100,116,139,.12);
		padding:var(--padding-sm) var(--padding-md) var(--padding-lg); color:var(--text-color);
	}
	.kp-mon *{box-sizing:border-box}
	.kp-mon .kp-topbar{display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;margin-bottom:14px}
	.kp-mon .kp-title{font-size:15px;font-weight:600}
	.kp-mon .kp-subtitle{font-size:12px;color:var(--text-muted);margin-top:2px}
	.kp-mon .kp-metrics{display:grid;grid-template-columns:repeat(auto-fit,minmax(210px,1fr));gap:14px;margin-bottom:16px}
	.kp-mon .kp-metric{display:flex;align-items:center;gap:14px;background:var(--card-bg);border:1px solid var(--border-color);border-radius:14px;padding:16px 18px;box-shadow:0 1px 2px rgba(15,23,42,.04)}
	.kp-mon .kp-metric-icon{width:44px;height:44px;flex:0 0 44px;border-radius:12px;display:flex;align-items:center;justify-content:center;background:var(--kp-gray-bg);color:var(--kp-gray)}
	.kp-mon .kp-metric-icon svg{width:22px;height:22px}
	.kp-mon .kp-metric .v{font-size:28px;font-weight:700;line-height:1.1;font-variant-numeric:tabular-nums}
	.kp-mon .kp-metric .l{font-size:13px;color:var(--text-muted);margin-top:3px}
	.kp-mon .kp-metric.hijau .kp-metric-icon{background:var(--kp-green-bg);color:var(--kp-green)}
	.kp-mon .kp-metric.hijau .v{color:var(--kp-green)}
	.kp-mon .kp-metric.merah .kp-metric-icon{background:var(--kp-red-bg);color:var(--kp-red)}
	.kp-mon .kp-metric.merah .v{color:var(--kp-red)}
	.kp-mon .kp-metric.biru .kp-metric-icon{background:var(--kp-blue-bg);color:var(--kp-blue)}
	.kp-mon .kp-overview{background:var(--card-bg);border:1px solid var(--border-color);border-radius:14px;padding:16px 18px;margin-bottom:16px;box-shadow:0 1px 2px rgba(15,23,42,.04)}
	.kp-mon .kp-overview-head{display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap;font-size:13px;margin-bottom:10px}
	.kp-mon .kp-overview-head b{font-weight:600}
	.kp-mon .kp-stack{display:flex;height:12px;border-radius:999px;overflow:hidden;background:var(--control-bg,#e5e7eb)}
	.kp-mon .kp-stack .sudah{background:#16a34a}
	.kp-mon .kp-stack .belum{background:#f59e0b}
	.kp-mon .kp-card{background:var(--card-bg);border:1px solid var(--border-color);border-radius:14px;padding:18px;margin-bottom:16px;box-shadow:0 1px 2px rgba(15,23,42,.04)}
	.kp-mon .kp-card-head{display:flex;align-items:center;justify-content:space-between;gap:10px;margin-bottom:14px}
	.kp-mon .kp-card h2{margin:0;font-size:15px;font-weight:600}
	.kp-mon .kp-card h2 .kp-jumlah{font-weight:600;color:var(--text-muted);font-size:12px;margin-left:6px;background:var(--kp-gray-bg);padding:2px 8px;border-radius:999px}
	.kp-mon .kp-table-wrap{overflow-x:auto;border:1px solid var(--border-color);border-radius:10px}
	.kp-mon table.kp-t{width:100%;border-collapse:collapse;font-size:13px}
	.kp-mon .kp-t th{padding:10px 12px;background:var(--subtle-fg,rgba(100,116,139,.06));border-bottom:1px solid var(--border-color);text-align:left;color:var(--text-muted);font-weight:600;font-size:12px;text-transform:uppercase;letter-spacing:.02em;white-space:nowrap}
	.kp-mon .kp-t td{padding:11px 12px;border-bottom:1px solid var(--border-color);vertical-align:middle}
	.kp-mon .kp-t tbody tr:last-child td{border-bottom:0}
	.kp-mon .kp-t td.num{text-align:center;font-variant-numeric:tabular-nums}
	.kp-mon .kp-t tr.muted td{color:var(--text-muted);opacity:.72}
	.kp-mon .kp-pegawai{display:flex;align-items:center;gap:10px}
	.kp-mon .kp-avatar{width:30px;height:30px;flex:0 0 30px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:11px;font-weight:700;background:var(--kp-blue-bg);color:var(--kp-blue)}
	.kp-mon .kp-nama{font-weight:600;line-height:1.25}
	.kp-mon .kp-kecil{font-size:12px;color:var(--text-muted)}
	.kp-mon .kp-badge{display:inline-block;padding:2px 9px;border-radius:999px;font-size:12px;font-weight:600;white-space:nowrap}
	.kp-mon .kp-badge.belum{background:var(--kp-red-bg);color:var(--kp-red)}
	.kp-mon .kp-badge.sudah{background:var(--kp-green-bg);color:var(--kp-green)}
	.kp-mon .kp-badge.abu{background:var(--kp-gray-bg);color:var(--kp-gray)}
	.kp-mon .kp-chips{display:flex;flex-wrap:wrap;gap:5px}
	.kp-mon .kp-chip{display:inline-block;padding:2px 8px;border-radius:6px;font-size:12px;background:var(--kp-gray-bg);color:var(--text-color);white-space:nowrap}
	.kp-mon .kp-chip.belum{background:var(--kp-red-bg);color:var(--kp-red)}
	.kp-mon .kp-progress{display:flex;align-items:center;gap:8px;min-width:120px}
	.kp-mon .kp-progress .track{flex:1;height:8px;border-radius:999px;background:var(--control-bg,#e5e7eb);overflow:hidden}
	.kp-mon .kp-progress .track i{display:block;height:100%;background:#16a34a;border-radius:999px}
	.kp-mon .kp-progress .pct{width:34px;text-align:right;font-size:12px;font-weight:600;font-variant-numeric:tabular-nums;color:var(--text-muted)}
	.kp-mon .kp-link{font-weight:600;cursor:pointer;color:var(--primary);white-space:nowrap}
	.kp-mon .kp-link:hover{text-decoration:underline}
	.kp-mon .kp-kosong{padding:30px 12px;text-align:center;color:var(--text-muted);font-size:13px;display:flex;flex-direction:column;align-items:center;gap:8px}
	.kp-mon .kp-kosong svg{width:26px;height:26px;opacity:.5}
	</style>`;

	const $root = $(`<div class="kp-mon">${css}<div class="kp-content"></div></div>`).appendTo(
		page.main
	);
	const $content = $root.find(".kp-content");

	const metric = (iconName, label, value, tone) => `
		<div class="kp-metric ${tone || ""}">
			<div class="kp-metric-icon">${icon(iconName)}</div>
			<div>
				<div class="v">${value}</div>
				<div class="l">${label}</div>
			</div>
		</div>`;

	const tautanDokumen = (name) =>
		`<span class="kp-link" data-doc="${esc(name)}">${esc(name)}</span>`;

	const inisial = (nama) =>
		esc(
			(nama || "")
				.split(/\s+/)
				.filter(Boolean)
				.slice(0, 2)
				.map((k) => k[0])
				.join("")
				.toUpperCase() || "?"
		);

	function dokumenPegawai(row) {
		const bagian = [];
		if (row.dokumen && row.dokumen.length) {
			bagian.push(row.dokumen.map(tautanDokumen).join(", "));
		}
		if (row.draft && row.draft.length) {
			bagian.push(
				`<span class="kp-kecil">Draft: ${row.draft.map(tautanDokumen).join(", ")}</span>`
			);
		}
		return bagian.length ? bagian.join("<br>") : "-";
	}

	function rekapDesignation() {
		if (data.per_designation && data.per_designation.length) return data.per_designation;
		const peta = new Map();
		(data.pegawai || []).forEach((r) => {
			const key = r.designation || "-";
			if (!peta.has(key)) {
				peta.set(key, { designation: key, total: 0, sudah: 0, belum: 0, nama_belum: [] });
			}
			const d = peta.get(key);
			d.total += 1;
			if (r.status === "Sudah") {
				d.sudah += 1;
			} else {
				d.belum += 1;
				d.nama_belum.push(r.employee_name || r.employee || "");
			}
		});
		return Array.from(peta.values()).sort((a, b) =>
			a.designation.localeCompare(b.designation)
		);
	}

	function renderPerDesignation(items) {
		const rows = (items || [])
			.map((d) => {
				const pct = d.total ? Math.round((d.sudah * 100) / d.total) : 0;
				const namaBelum = (d.nama_belum || []).length
					? `<div class="kp-chips">${(d.nama_belum || [])
							.map((n) => `<span class="kp-chip belum">${esc(n)}</span>`)
							.join("")}</div>`
					: `<span class="kp-badge sudah">${__("Semua sudah melapor")}</span>`;
				return `<tr class="${d.total ? "" : "muted"}">
					<td><div class="kp-nama">${esc(d.designation || "")}</div></td>
					<td class="num">${esc(String(d.total ?? 0))}</td>
					<td class="num"><span class="kp-badge sudah">${esc(String(d.sudah ?? 0))}</span></td>
					<td class="num"><span class="kp-badge ${d.belum ? "belum" : "abu"}">${esc(String(d.belum ?? 0))}</span></td>
					<td>
						<div class="kp-progress">
							<span class="track"><i style="width:${pct}%"></i></span>
							<span class="pct">${pct}%</span>
						</div>
					</td>
					<td>${namaBelum}</td>
				</tr>`;
			})
			.join("");
		return `<div class="kp-table-wrap">
			<table class="kp-t">
				<thead>
					<tr>
						<th>${__("Designation")}</th>
						<th style="text-align:center">${__("Aktif")}</th>
						<th style="text-align:center">${__("Sudah")}</th>
						<th style="text-align:center">${__("Belum")}</th>
						<th>${__("Progres")}</th>
						<th>${__("Nama Belum Melapor")}</th>
					</tr>
				</thead>
				<tbody>${rows}</tbody>
			</table>
		</div>`;
	}

	function renderTabelPegawai(rows, jenis) {
		const pesanKosong =
			jenis === "sudah"
				? __("Belum ada pegawai yang melapor pada tanggal ini.")
				: __("Semua pegawai sudah melapor pada tanggal ini.");
		if (!rows.length) {
			return `<div class="kp-kosong">${icon("circle-check")}<div>${pesanKosong}</div></div>`;
		}
		const body = rows
			.map(
				(r, i) => `<tr>
					<td class="num">${i + 1}</td>
					<td>
						<div class="kp-pegawai">
							<span class="kp-avatar">${inisial(r.employee_name || r.employee)}</span>
							<div>
								<div class="kp-nama">${esc(r.employee_name || "")}</div>
								<div class="kp-kecil">${esc(r.employee || "")}</div>
							</div>
						</div>
					</td>
					<td>${esc(r.designation || "-")}</td>
					<td>${
					jenis === "sudah"
						? dokumenPegawai(r)
						: r.draft && r.draft.length
						? dokumenPegawai(r)
						: "-"
				}</td>
				</tr>`
			)
			.join("");
		const kolomTerakhir = jenis === "sudah" ? __("Dokumen") : __("Keterangan");
		return `<div class="kp-table-wrap">
			<table class="kp-t">
				<thead>
					<tr>
						<th style="width:52px">${__("No")}</th>
						<th>${__("Nama Pegawai")}</th>
						<th>${__("Designation")}</th>
						<th>${kolomTerakhir}</th>
					</tr>
				</thead>
				<tbody>${body}</tbody>
			</table>
		</div>`;
	}

	function renderDraft(drafts) {
		if (!drafts || !drafts.length) {
			return `<div class="kp-kosong">${icon("circle-check")}<div>${__("Tidak ada dokumen yang belum di-submit pada tanggal ini.")}</div></div>`;
		}
		const body = drafts
			.map(
				(d) => `<tr>
					<td>${tautanDokumen(d.name)}</td>
					<td>${esc(d.dokter || "-")}</td>
					<td>${
						(d.petugas || []).length
							? `<div class="kp-chips">${(d.petugas || [])
									.map((p) => `<span class="kp-chip">${esc(p)}</span>`)
									.join("")}</div>`
							: "-"
					}</td>
					<td><span class="kp-badge abu">${esc(d.status_pekerjaan || "-")}</span></td>
				</tr>`
			)
			.join("");
		return `<div class="kp-table-wrap">
			<table class="kp-t">
				<thead>
					<tr>
						<th>${__("Dokumen")}</th>
						<th>${__("Dokter")}</th>
						<th>${__("Petugas")}</th>
						<th>${__("Status Pekerjaan")}</th>
					</tr>
				</thead>
				<tbody>${body}</tbody>
			</table>
		</div>`;
	}

	function render() {
		if (!data) return;
		const r = data.ringkasan || {};
		const semua = data.pegawai || [];
		const total = Number(r.total_pegawai) || 0;
		const sudahSemua = Number(r.sudah_melapor) || 0;
		const belumSemua = Number(r.belum_melapor) || 0;
		const pctSudah = total ? Math.round((sudahSemua * 100) / total) : 0;
		const kata = (cari.get_value() || "").trim().toLowerCase();
		const cocok = (row) => {
			if (!kata) return true;
			const isi = `${row.employee_name || ""} ${row.employee || ""} ${row.designation || ""}`.toLowerCase();
			return isi.includes(kata);
		};
		const sudah = semua.filter((row) => row.status === "Sudah" && cocok(row));
		const belum = semua.filter((row) => row.status !== "Sudah" && cocok(row));

		$content.html(`
			<div class="kp-topbar">
				<div>
					<div class="kp-title">${__("Monitoring Pelaporan Harian")}</div>
					<div class="kp-subtitle">${__("Tanggal")} ${esc(frappe.datetime.str_to_user(tanggal.get_value() || ""))}</div>
				</div>
			</div>
			<div class="kp-metrics">
				${metric("users", __("Pegawai dipantau"), total, "biru")}
				${metric("circle-check", __("Sudah melapor"), sudahSemua, sudahSemua ? "hijau" : "")}
				${metric("clock", __("Belum melapor"), belumSemua, belumSemua ? "merah" : "")}
			</div>
			<div class="kp-overview">
				<div class="kp-overview-head">
					<span><b>${__("Progres pelaporan")}</b> — ${pctSudah}% ${__("pegawai sudah melapor")}</span>
					<span class="kp-kecil">${sudahSemua} ${__("sudah")} · ${belumSemua} ${__("belum")}</span>
				</div>
				<div class="kp-stack">
					<span class="sudah" style="width:${pctSudah}%"></span>
					<span class="belum" style="width:${100 - pctSudah}%"></span>
				</div>
			</div>
			<div class="kp-card">
				<div class="kp-card-head"><h2>${__("Rekap Semua Designation")}</h2></div>
				${renderPerDesignation(rekapDesignation())}
			</div>
			<div class="kp-card">
				<div class="kp-card-head">
					<h2>${__("Pegawai Sudah Melapor")}<span class="kp-jumlah">${sudah.length}</span></h2>
				</div>
				${renderTabelPegawai(sudah, "sudah")}
			</div>
			<div class="kp-card">
				<div class="kp-card-head">
					<h2>${__("Pegawai Belum Melapor")}<span class="kp-jumlah">${belum.length}</span></h2>
				</div>
				${renderTabelPegawai(belum, "belum")}
			</div>
			<div class="kp-card">
				<div class="kp-card-head"><h2>${__("Dokumen Belum di-submit")}</h2></div>
				${renderDraft(data.dokumen_draft || [])}
			</div>`);
	}

	const load = frappe.utils.debounce(function () {
		$content.html(`<div class="kp-kosong">${__("Memuat data...")}</div>`);
		frappe.call({
			method: METHOD + "get_monitoring",
			args: { tanggal: tanggal.get_value() },
			callback: (res) => {
				data = res.message || {
					ringkasan: {},
					per_designation: [],
					pegawai: [],
					dokumen_draft: [],
				};
				render();
			},
		});
	}, 200);

	function set_tanggal(nilai) {
		tanggal.set_value(nilai);
		load();
	}

	function geser_tanggal(selisih) {
		const sekarang = frappe.datetime.str_to_obj(tanggal.get_value() || frappe.datetime.get_today());
		const baru = frappe.datetime.add_days(sekarang, selisih);
		set_tanggal(frappe.datetime.obj_to_str(baru));
	}

	$root.on("click", "[data-doc]", function () {
		frappe.set_route("Form", "Laporan Pekerjaan", $(this).data("doc"));
	});

	load();
};
