frappe.pages["bmhp-dashboard"].on_page_load = function (wrapper) {
	const page = frappe.ui.make_app_page({
		parent: wrapper,
		title: __("Dashboard BMHP"),
		single_column: true,
	});
	const METHOD = "eformulir.farmasi_bmhp.page.bmhp_dashboard.bmhp_dashboard.";
	const esc = frappe.utils.escape_html;
	const today = frappe.datetime.get_today();
	const fmt = (d) => frappe.datetime.str_to_user(d);

	const from = page.add_field({
		fieldname: "from_date",
		label: __("Dari"),
		fieldtype: "Date",
		default: frappe.datetime.month_start(),
		change: () => load(),
	});
	const to = page.add_field({
		fieldname: "to_date",
		label: __("Sampai"),
		fieldtype: "Date",
		default: today,
		change: () => load(),
	});
	page.set_primary_action(__("Mutasi baru"), () => frappe.set_route("bmhp-input"), "add");
	page.set_secondary_action(__("Refresh"), () => load(), "refresh");
	page.add_menu_item(__("Master box"), () => frappe.set_route("List", "BMHP Box"));
	page.add_menu_item(__("Serah terima"), () => frappe.set_route("List", "Serah Terima BMHP"));
	page.add_menu_item(__("Riwayat mutasi"), () => frappe.set_route("List", "Mutasi Stok Box BMHP"));

	const css = `
	<style>
	.bmhp-dash{padding:6px 4px 28px}
	.bmhp-dash .bm-bar{display:flex;flex-wrap:wrap;align-items:center;gap:8px;margin:6px 0 16px}
	.bmhp-dash .bm-chip{border:1px solid var(--border-color);background:var(--card-bg);color:var(--text-color);border-radius:999px;padding:4px 14px;font-size:12px;cursor:pointer}
	.bmhp-dash .bm-chip:hover{border-color:var(--text-muted)}
	.bmhp-dash .bm-chip.active{background:var(--text-color);color:var(--card-bg);border-color:var(--text-color)}
	.bmhp-dash .bm-period{margin-left:auto;font-size:12px;color:var(--text-muted)}
	.bmhp-dash .bm-metrics{display:grid;grid-template-columns:repeat(auto-fit,minmax(190px,1fr));gap:12px;margin-bottom:16px}
	.bmhp-dash .bm-metric{background:var(--card-bg);border:1px solid var(--border-color);border-radius:12px;padding:14px 16px}
	.bmhp-dash .bm-metric .l{font-size:12px;color:var(--text-muted)}
	.bmhp-dash .bm-metric .v{font-size:28px;font-weight:600;line-height:1.2;margin:4px 0 2px}
	.bmhp-dash .bm-metric .s{font-size:12px;color:var(--text-muted)}
	.bmhp-dash .bm-metric.red .v{color:var(--red-600)}
	.bmhp-dash .bm-metric.orange .v{color:var(--orange-600)}
	.bmhp-dash .bm-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(440px,100%),1fr));gap:12px;margin-bottom:12px}
	.bmhp-dash .bm-card{background:var(--card-bg);border:1px solid var(--border-color);border-radius:12px;overflow:hidden}
	.bmhp-dash .bm-card .hd{display:flex;justify-content:space-between;align-items:center;padding:12px 16px;border-bottom:1px solid var(--border-color);font-weight:600;font-size:13px}
	.bmhp-dash .bm-card .cnt{font-weight:400;font-size:11px;color:var(--text-muted);background:var(--control-bg);border-radius:999px;padding:2px 10px}
	.bmhp-dash .bm-card .bd{padding:2px 16px 8px;overflow-x:auto}
	.bmhp-dash table.bm-t{width:100%;border-collapse:collapse;font-size:13px}
	.bmhp-dash .bm-t th{font-size:11px;font-weight:500;color:var(--text-muted);text-align:left;padding:10px 8px 6px;white-space:nowrap}
	.bmhp-dash .bm-t td{padding:9px 8px;border-top:1px solid var(--border-color);vertical-align:middle}
	.bmhp-dash .bm-t tr:first-child td{border-top:none}
	.bmhp-dash .r{text-align:right!important}
	.bmhp-dash .bm-name{font-weight:500}
	.bmhp-dash .bm-code{font-size:11px;color:var(--text-muted)}
	.bmhp-dash .bm-prog{height:5px;border-radius:3px;background:var(--control-bg);margin-top:5px;min-width:70px}
	.bmhp-dash .bm-prog i{display:block;height:100%;border-radius:3px}
	.bmhp-dash .bm-empty{padding:28px 8px;text-align:center;color:var(--text-muted);font-size:13px}
	.bmhp-dash .bm-nowrap{white-space:nowrap}
	</style>`;

	const $root = $(`<div class="bmhp-dash">${css}<div class="bm-bar"></div><div class="bm-content"></div></div>`).appendTo(page.main);
	const $bar = $root.find(".bm-bar");
	const $content = $root.find(".bm-content");

	const presets = [
		{ k: "today", t: __("Hari ini"), r: () => [today, today] },
		{ k: "7d", t: __("7 hari"), r: () => [frappe.datetime.add_days(today, -6), today] },
		{ k: "month", t: __("Bulan ini"), r: () => [frappe.datetime.month_start(), today] },
		{
			k: "last",
			t: __("Bulan lalu"),
			r: () => [
				frappe.datetime.add_months(frappe.datetime.month_start(), -1),
				frappe.datetime.add_days(frappe.datetime.month_start(), -1),
			],
		},
	];

	const boxLink = (b) => `<a href="/app/bmhp-box/${encodeURIComponent(b)}">${esc(b)}</a>`;
	const itemCell = (code, name) =>
		`<div class="bm-name">${esc(name || code)}</div><div class="bm-code">${esc(code)}</div>`;
	const empty = (t) => `<div class="bm-empty">${t}</div>`;
	const table = (heads, rows, emptyText) => {
		if (!rows.length) return empty(emptyText);
		const th = heads.map((h) => `<th class="${h.r ? "r" : ""}">${h.t}</th>`).join("");
		return `<table class="bm-t"><thead><tr>${th}</tr></thead><tbody>${rows.join("")}</tbody></table>`;
	};
	const card = (title, count, body) => `
		<div class="bm-card">
			<div class="hd"><span>${title}</span><span class="cnt">${count}</span></div>
			<div class="bd">${body}</div>
		</div>`;
	const metric = (label, value, sub, tone) => `
		<div class="bm-metric ${tone || ""}">
			<div class="l">${label}</div><div class="v">${value}</div><div class="s">${sub}</div>
		</div>`;
	const STATUS_CLS = { Keluar: "orange", Masuk: "green", "Stok Kosong": "red" };

	function renderBar(d) {
		const f = from.get_value();
		const t = to.get_value();
		const chips = presets
			.map((p) => {
				const [a, b] = p.r();
				return `<button class="bm-chip ${a === f && b === t ? "active" : ""}" data-k="${p.k}">${p.t}</button>`;
			})
			.join("");
		const period = d ? `${__("Periode")} ${fmt(d.from_date)} - ${fmt(d.to_date)}` : "";
		$bar.html(`${chips}<span class="bm-period">${period}</span>`);
	}

	function render(d) {
		const s = d.summary || {};
		const stok = d.stok || [];

		const metrics = `<div class="bm-metrics">
			${metric(__("Total keluar"), s.total_keluar || 0, __("unit pada periode ini"))}
			${metric(__("Jumlah mutasi"), s.jumlah_mutasi || 0, __("transaksi tersimpan"))}
			${metric(__("Stok kosong"), s.stok_kosong || 0, s.stok_kosong ? __("item perlu segera diisi") : __("semua item tersedia"), s.stok_kosong ? "red" : "")}
			${metric(__("Kurang dari default"), s.kurang || 0, s.kurang ? __("item di bawah qty default") : __("semua sesuai default"), s.kurang ? "orange" : "")}
		</div>`;

		const keluar = table(
			[{ t: __("Item") }, { t: __("Box") }, { t: __("Qty"), r: 1 }],
			(d.item_keluar || []).map(
				(r) => `<tr><td>${itemCell(r.item_code, r.item_name)}</td><td>${boxLink(r.box)}</td><td class="r"><b>${r.qty}</b></td></tr>`
			),
			__("Tidak ada item keluar pada periode ini.")
		);

		const stokRows = stok.map((r) => {
			const pct = r.default_qty ? Math.max(0, Math.min(100, Math.round((r.actual_qty / r.default_qty) * 100))) : 0;
			const color = r.out_of_stock ? "var(--red-500)" : "var(--orange-500)";
			return `<tr>
				<td>${itemCell(r.item_code, r.item_name)}</td>
				<td>${boxLink(r.box)}</td>
				<td class="r bm-nowrap"><b>${r.actual_qty}</b> / ${r.default_qty}<div class="bm-prog"><i style="width:${pct}%;background:${color}"></i></div></td>
				<td class="bm-nowrap"><span class="indicator-pill ${r.out_of_stock ? "red" : "orange"}">${r.out_of_stock ? __("Kosong") : __("Kurang")}</span></td>
				<td class="r"><button class="btn btn-xs btn-default btn-refill" data-box="${esc(r.box)}" data-item="${esc(r.item_code)}">${__("Isi ulang")}</button></td>
			</tr>`;
		});
		const stokTbl = table(
			[{ t: __("Item") }, { t: __("Box") }, { t: __("Aktual / default"), r: 1 }, { t: __("Status") }, { t: "" }],
			stokRows,
			__("Semua box sesuai qty default.")
		);

		const maxBox = Math.max(1, ...(d.per_box || []).map((r) => r.qty || 0));
		const perBox = table(
			[{ t: __("Box") }, { t: __("Mutasi"), r: 1 }, { t: __("Qty keluar"), r: 1 }],
			(d.per_box || []).map(
				(r) => `<tr><td>${boxLink(r.box)}</td><td class="r">${r.kali}</td>
					<td class="r bm-nowrap"><b>${r.qty}</b><div class="bm-prog"><i style="width:${Math.round((r.qty / maxBox) * 100)}%;background:var(--blue-500)"></i></div></td></tr>`
			),
			__("Belum ada data pada periode ini.")
		);

		const multiDay = d.from_date !== d.to_date;
		const terbaru = table(
			[{ t: multiDay ? __("Waktu") : __("Jam") }, { t: __("Item") }, { t: __("Box") }, { t: __("Status") }, { t: __("Qty"), r: 1 }],
			(d.terbaru || []).map((r) => {
				const jam = esc((r.posting_time || "").slice(0, 5));
				const waktu = multiDay ? `${esc(fmt(r.posting_date).slice(0, 5))}<div class="bm-code">${jam}</div>` : jam;
				const qty = r.status === "Stok Kosong" ? "-" : (r.status === "Keluar" ? "-" : "+") + r.qty;
				return `<tr><td class="bm-nowrap">${waktu}</td>
					<td><a href="/app/mutasi-stok-box-bmhp/${encodeURIComponent(r.name)}">${itemCell(r.item_code, r.item_name)}</a></td>
					<td>${boxLink(r.box)}</td>
					<td class="bm-nowrap"><span class="indicator-pill ${STATUS_CLS[r.status] || "gray"}">${esc(r.status)}</span></td>
					<td class="r"><b>${qty}</b></td></tr>`;
			}),
			__("Belum ada mutasi pada periode ini.")
		);

		$content.html(`
			${metrics}
			<div class="bm-grid">
				${card(__("Stok kosong dan perlu isi ulang"), stok.length, stokTbl)}
				${card(__("Ringkasan item keluar"), (d.item_keluar || []).length, keluar)}
			</div>
			<div class="bm-grid">
				${card(__("Rekap per box"), (d.per_box || []).length, perBox)}
				${card(__("Mutasi terbaru"), (d.terbaru || []).length, terbaru)}
			</div>`);
	}

	const load = frappe.utils.debounce(function () {
		if (!$content.children().length) $content.html(empty(__("Memuat data...")));
		frappe.call({
			method: METHOD + "get_dashboard",
			args: { from_date: from.get_value(), to_date: to.get_value() },
			callback: (r) => {
				const d = r.message || {};
				renderBar(d);
				render(d);
			},
		});
	}, 200);

	$root.on("click", ".bm-chip", function () {
		const p = presets.find((x) => x.k === $(this).data("k"));
		const [a, b] = p.r();
		from.set_value(a);
		to.set_value(b);
	});

	$root.on("click", ".btn-refill", function () {
		const box = $(this).data("box");
		const item = $(this).data("item");
		frappe.confirm(__("Isi ulang {0} di box {1} sampai qty default?", [item, box]), () => {
			frappe.call({
				method: METHOD + "refill",
				args: { box: box, item_code: item },
				freeze: true,
				callback: () => {
					frappe.show_alert({ message: __("Mutasi masuk tersimpan"), indicator: "green" });
					load();
				},
			});
		});
	});

	load();
};