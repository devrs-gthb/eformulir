frappe.pages["bmhp-input"].on_page_load = function (wrapper) {
	const page = frappe.ui.make_app_page({
		parent: wrapper,
		title: __("Input mutasi BMHP"),
		single_column: true,
	});
	const M = "eformulir.farmasi_bmhp.page.bmhp_input.bmhp_input.";
	const esc = frappe.utils.escape_html;
	const LAST_BOX = "bmhp_last_box";

	const S = {
		boxes: [],
		box: "",
		items: [],
		recent: [],
		sel: "",
		status: "Keluar",
		filter: "all",
		q: "",
		msg: "",
		loading: false,
		busy: false,
		savedDoc: "",
		savedItem: "",
	};

	const STATUS = {
		Keluar: {
			k: "out",
			pill: "orange",
			hint: __("Catat pemakaian. Jumlah tidak boleh melebihi stok aktual."),
		},
		Masuk: {
			k: "in",
			pill: "green",
			hint: __("Catat pengisian. Maksimal sampai qty default."),
		},
		"Stok Kosong": {
			k: "empty",
			pill: "red",
			hint: __("Item ditandai habis. Jumlah tidak diperlukan."),
		},
	};

	page.add_menu_item(__("Dashboard"), () => frappe.set_route("bmhp-dashboard"));
	page.add_menu_item(__("Riwayat mutasi"), () => frappe.set_route("List", "Mutasi Stok Box BMHP"));
	page.set_secondary_action(__("Muat ulang"), () => (S.box ? loadBox() : loadBoxes()), "refresh");

	const css = `<style>
	.bmi{padding:2px 2px 28px;max-width:1180px}
	.bmi *{box-sizing:border-box}

	.bmi-bar{display:flex;flex-wrap:wrap;align-items:flex-end;gap:12px 16px;background:var(--card-bg);border:1px solid var(--border-color);border-radius:12px;padding:12px 16px;margin-bottom:12px}
	.bmi-bar .bmi-field{flex:1 1 300px;min-width:0}
	.bmi-bar label{display:block;font-size:11px;font-weight:600;letter-spacing:.04em;text-transform:uppercase;color:var(--text-muted);margin-bottom:5px}
	.bmi-bar select{height:36px}
	.bmi-stats{display:flex;flex-wrap:wrap;align-items:center;gap:6px;padding-bottom:2px}
	.bmi-tag{display:inline-flex;align-items:center;gap:5px;font-size:12px;color:var(--text-muted);background:var(--control-bg);border-radius:999px;padding:5px 11px;white-space:nowrap}
	.bmi-tag b{color:var(--text-color);font-weight:600}
	.bmi-tag.warn{background:var(--red-100,#fde8e8);color:var(--red-700,#9b1c1c)}
	.bmi-tag.warn b{color:var(--red-700,#9b1c1c)}
	.bmi-tag.mid{background:var(--orange-100,#fdf1e0);color:var(--orange-700,#8a4b05)}
	.bmi-tag.mid b{color:var(--orange-700,#8a4b05)}
	.bmi-tag.good{background:var(--green-100,#e3f5ea);color:var(--green-700,#1f6b40)}

	.bmi-grid{display:grid;grid-template-columns:minmax(0,1.05fr) minmax(0,1fr);gap:12px;align-items:start}
	.bmi-card{background:var(--card-bg);border:1px solid var(--border-color);border-radius:12px;overflow:hidden}
	.bmi-hd{display:flex;justify-content:space-between;align-items:center;gap:10px;padding:12px 16px;border-bottom:1px solid var(--border-color);font-size:13px;font-weight:600}
	.bmi-hd .sub{font-size:11px;font-weight:400;color:var(--text-muted);text-align:right}
	.bmi-bd{padding:14px 16px}

	.bmi-picker .bmi-bd{padding:12px 12px 0}
	.bmi-searchwrap{position:relative}
	.bmi-searchwrap input{height:36px;padding-right:44px}
	.bmi-searchwrap .kbd{position:absolute;right:10px;top:50%;transform:translateY(-50%);font-size:11px;color:var(--text-muted);border:1px solid var(--border-color);border-radius:5px;padding:1px 6px;pointer-events:none}
	.bmi-filters{display:flex;flex-wrap:wrap;gap:6px;margin:10px 0 8px}
	.bmi-chip{border:1px solid var(--border-color);background:var(--card-bg);color:var(--text-color);border-radius:999px;padding:3px 11px;font-size:12px;line-height:1.6;cursor:pointer}
	.bmi-chip:hover{border-color:var(--text-muted)}
	.bmi-chip.active{background:var(--text-color);border-color:var(--text-color);color:var(--card-bg)}
	.bmi-chip .n{margin-left:5px;opacity:.65}
	.bmi-rows{max-height:396px;overflow-y:auto;padding:2px 0 10px}
	.bmi-row{display:grid;grid-template-columns:minmax(0,1fr) auto 66px;gap:10px;align-items:center;width:100%;text-align:left;font:inherit;color:inherit;background:none;border:1px solid transparent;border-radius:9px;padding:8px 10px;cursor:pointer;position:relative}
	.bmi-row:hover{background:var(--control-bg)}
	.bmi-row:focus-visible{outline:2px solid var(--blue-500,#2490ef);outline-offset:1px}
	.bmi-row.sel{background:var(--control-bg);border-color:var(--border-color)}
	.bmi-row.sel:before{content:"";position:absolute;left:0;top:8px;bottom:8px;width:3px;border-radius:3px;background:var(--blue-500,#2490ef)}
	.bmi-row.flash{animation:bmiFlash 1.4s ease}
	.bmi-row .nm{display:block;font-size:13px;font-weight:500;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
	.bmi-row .cd{display:block;font-size:11px;color:var(--text-muted);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
	.bmi-row .nums{text-align:right;font-size:12px;color:var(--text-muted);white-space:nowrap}
	.bmi-row .nums b{font-size:13px;color:var(--text-color)}
	.bmi-row .flag{text-align:right}
	.bmi-prog{display:block;height:4px;border-radius:3px;background:var(--border-color);margin-top:5px;overflow:hidden}
	.bmi-prog i{display:block;height:100%;border-radius:3px}

	.bmi-sel{display:flex;justify-content:space-between;align-items:center;gap:12px;border:1px dashed var(--border-color);border-radius:10px;padding:10px 12px;margin-bottom:14px;min-height:58px}
	.bmi-sel.on{border-style:solid;background:var(--control-bg)}
	.bmi-sel .t1{font-size:14px;font-weight:600;line-height:1.3}
	.bmi-sel .t2{font-size:11px;color:var(--text-muted);margin-top:2px}
	.bmi-sel .ph{font-size:12px;color:var(--text-muted)}
	.bmi-sel .nums{text-align:right;white-space:nowrap;font-size:12px;color:var(--text-muted)}
	.bmi-sel .nums b{font-size:15px;color:var(--text-color)}
	.bmi-sel .prog{display:block;height:5px;border-radius:3px;background:var(--border-color);margin-top:5px;min-width:88px;overflow:hidden}
	.bmi-sel .prog i{display:block;height:100%;border-radius:3px}
	.bmi-f{margin-bottom:14px}
	.bmi-f>label{display:block;font-size:11px;font-weight:600;letter-spacing:.04em;text-transform:uppercase;color:var(--text-muted);margin-bottom:6px}
	.bmi-seg{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px}
	.bmi-seg button{border:1px solid var(--border-color);background:var(--card-bg);color:var(--text-color);border-radius:9px;padding:8px 6px;font-size:13px;line-height:1.25;cursor:pointer;text-align:center}
	.bmi-seg button small{display:block;font-size:10px;font-weight:400;color:var(--text-muted);margin-top:2px}
	.bmi-seg button:hover{border-color:var(--text-muted)}
	.bmi-seg button.on.out{background:var(--orange-100,#fdf1e0);border-color:var(--orange-500,#e8943a);color:var(--orange-700,#8a4b05);font-weight:600}
	.bmi-seg button.on.in{background:var(--green-100,#e3f5ea);border-color:var(--green-500,#38a169);color:var(--green-700,#1f6b40);font-weight:600}
	.bmi-seg button.on.empty{background:var(--red-100,#fde8e8);border-color:var(--red-500,#e24c4c);color:var(--red-700,#9b1c1c);font-weight:600}
	.bmi-seg button.on small{color:inherit;opacity:.8}
	.bmi-hint{font-size:11px;color:var(--text-muted);margin-top:6px}
	.bmi-qty{display:flex;align-items:center;gap:8px}
	.bmi-qty .step{flex:0 0 auto;width:38px;height:36px;border:1px solid var(--border-color);border-radius:9px;background:var(--card-bg);color:var(--text-color);font-size:17px;line-height:1;cursor:pointer}
	.bmi-qty .step:hover{border-color:var(--text-muted)}
	.bmi-qty input{flex:1 1 auto;min-width:0;height:36px;text-align:center;font-weight:600}
	.bmi-qty .max{flex:0 0 auto;height:34px;padding:0 12px;font-size:12px;border:1px solid var(--border-color);border-radius:9px;background:var(--card-bg);color:var(--text-color);cursor:pointer}
	.bmi-qty .max:hover{border-color:var(--text-muted)}
	.bmi-preview{display:flex;flex-wrap:wrap;align-items:center;gap:6px;font-size:12px;color:var(--text-muted);margin-top:8px;min-height:17px}
	.bmi-preview b{color:var(--text-color)}
	.bmi-preview .arr{opacity:.6}
	.bmi-preview.bad b{color:var(--red-600)}
	.bmi-msg{font-size:12px;min-height:17px;margin-bottom:10px;color:var(--text-muted)}
	.bmi-msg.err{color:var(--red-600)}
	.bmi-actions{display:flex;align-items:center;gap:8px}
	.bmi-actions .btn-primary{flex:1;height:38px;font-weight:600}
	.bmi-actions .btn-default{height:38px}

	.bmi-recent-wrap{margin-top:12px}
	.bmi-t{width:100%;border-collapse:collapse;font-size:13px}
	.bmi-t th{font-size:11px;font-weight:500;color:var(--text-muted);text-align:left;padding:7px 10px;white-space:nowrap}
	.bmi-t td{padding:9px 10px;border-top:1px solid var(--border-color);vertical-align:middle}
	.bmi-t .r{text-align:right!important}
	.bmi-t .time{white-space:nowrap;font-variant-numeric:tabular-nums}
	.bmi-t .it{font-weight:500}
	.bmi-t .cd{font-size:11px;color:var(--text-muted)}
	.bmi-t .note{font-size:12px;color:var(--text-muted);max-width:300px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
	.bmi-t .stok{white-space:nowrap;font-variant-numeric:tabular-nums}
	.bmi-t .stok b{color:var(--text-color)}
	.bmi-t td:last-child{text-align:right;white-space:nowrap}
	.bmi-t tr.new{animation:bmiNew 1.6s ease}
	.bmi-empty{padding:26px 10px;text-align:center;color:var(--text-muted);font-size:13px}
	.bmi-empty .btn{margin-top:10px}
	.bmi-sk{height:44px;border-radius:9px;margin:6px 0;background:linear-gradient(90deg,var(--control-bg),var(--border-color),var(--control-bg));background-size:200% 100%;animation:bmiSk 1.2s linear infinite}
	@keyframes bmiFlash{0%{background:var(--green-100,#e3f5ea)}100%{background:transparent}}
	@keyframes bmiNew{0%{background:var(--green-100,#e3f5ea)}100%{background:transparent}}
	@keyframes bmiSk{0%{background-position:200% 0}100%{background-position:-200% 0}}

	@media(max-width:980px){
		.bmi-grid{grid-template-columns:1fr}
		.bmi-rows{max-height:56vh}
		.bmi-form .bmi-actions{position:sticky;bottom:0;z-index:3;background:var(--card-bg);border-top:1px solid var(--border-color);padding:10px 0 2px;margin-top:2px}
		.bmi-t .note{max-width:150px}
	}
	@media(max-width:560px){
		.bmi-seg button small{display:none}
		.bmi-bar{padding:10px 12px}
		.bmi-t th:nth-child(5),.bmi-t td:nth-child(5){display:none}
	}
	</style>`;

	const $root = $(`<div class="bmi">${css}
		<div class="bmi-bar">
			<div class="bmi-field">
				<label for="bmi-box">${__("Box")}</label>
				<select id="bmi-box" class="form-control bmi-box"></select>
			</div>
			<div class="bmi-stats" aria-live="polite"></div>
		</div>
		<div class="bmi-grid">
			<section class="bmi-card bmi-picker" aria-label="${__("Daftar item")}">
				<div class="bmi-hd"><span>${__("Isi box")}</span><span class="sub bmi-pickersub"></span></div>
				<div class="bmi-bd">
					<div class="bmi-searchwrap">
						<input type="search" class="form-control bmi-search" autocomplete="off" placeholder="${__("Cari kode atau nama item")}" aria-label="${__("Cari item")}">
						<span class="kbd">/</span>
					</div>
					<div class="bmi-filters" role="group" aria-label="${__("Saring item")}"></div>
					<div class="bmi-rows" role="listbox" aria-label="${__("Item pada box")}"></div>
				</div>
			</section>
			<section class="bmi-card bmi-form" id="bmi-form-card" aria-label="${__("Catat mutasi")}">
				<div class="bmi-hd"><span>${__("Catat mutasi")}</span><span class="sub bmi-formsub"></span></div>
				<div class="bmi-bd">
					<div class="bmi-sel"></div>
					<div class="bmi-f">
						<label>${__("Status")}</label>
						<div class="bmi-seg" role="radiogroup" aria-label="${__("Status mutasi")}">
							<button type="button" data-s="Keluar" role="radio">${__("Keluar")}<small>${__("stok berkurang")}</small></button>
							<button type="button" data-s="Masuk" role="radio">${__("Masuk")}<small>${__("stok bertambah")}</small></button>
							<button type="button" data-s="Stok Kosong" role="radio">${__("Stok kosong")}<small>${__("tandai habis")}</small></button>
						</div>
						<div class="bmi-hint bmi-statushint"></div>
					</div>
					<div class="bmi-f bmi-qtywrap">
						<label>${__("Jumlah")} <span class="bmi-uom"></span></label>
						<div class="bmi-qty">
							<button type="button" class="step bmi-minus" aria-label="${__("Kurangi jumlah")}">&minus;</button>
							<input type="number" class="form-control bmi-qty" min="1" step="1" value="1" inputmode="numeric" aria-label="${__("Jumlah")}">
							<button type="button" class="step bmi-plus" aria-label="${__("Tambah jumlah")}">+</button>
							<button type="button" class="max bmi-max" title="${__("Isi jumlah maksimal yang diizinkan")}">${__("Maks")}</button>
						</div>
						<div class="bmi-preview bmi-preview"></div>
					</div>
					<div class="bmi-f">
						<label for="bmi-notes">${__("Catatan")} <span style="text-transform:none;font-weight:400">(${__("opsional")})</span></label>
						<input id="bmi-notes" type="text" class="form-control bmi-notes" autocomplete="off" placeholder="${__("Contoh: dipakai di poli urologi")}">
					</div>
					<div class="bmi-msg" role="status" aria-live="polite"></div>
					<div class="bmi-actions">
						<button type="button" class="btn btn-primary bmi-save">${__("Simpan")}</button>
						<button type="button" class="btn btn-default bmi-reset">${__("Kosongkan")}</button>
					</div>
				</div>
			</section>
		</div>
		<section class="bmi-card bmi-recent-wrap" aria-label="${__("Input saya hari ini")}">
			<div class="bmi-hd"><span>${__("Input saya hari ini")}</span><span class="sub bmi-recentsub"></span></div>
			<div class="bmi-recent"></div>
		</section>
	</div>`).appendTo(page.main);

	const el = (s) => $root.find(s);
	const cur = () => S.items.find((i) => i.item_code === S.sel) || null;
	const toInt = (v) => {
		const n = parseInt(v, 10);
		return isNaN(n) ? 0 : n;
	};
	const qtyVal = () => toInt(el(".bmi-qty").val());
	const maxFor = (i, status) => {
		if (!i) return 0;
		if (status === "Keluar") return i.actual_qty;
		if (status === "Masuk") return Math.max(i.default_qty - i.actual_qty, 0);
		return 0;
	};
	const pctOf = (i) =>
		i && i.default_qty ? Math.max(0, Math.min(100, Math.round((i.actual_qty / i.default_qty) * 100))) : 0;
	const toneOf = (i) => (i.out_of_stock ? "red" : i.actual_qty < i.default_qty ? "orange" : "green");
	const pillOf = (i, withGood) => {
		if (i.out_of_stock) return `<span class="indicator-pill red">${__("Kosong")}</span>`;
		if (i.actual_qty < i.default_qty) return `<span class="indicator-pill orange">${__("Kurang")}</span>`;
		return withGood ? `<span class="indicator-pill green">${__("Cukup")}</span>` : "";
	};

	function readLastBox() {
		try {
			return localStorage.getItem(LAST_BOX) || "";
		} catch (e) {
			return "";
		}
	}

	function writeLastBox(v) {
		try {
			if (v) localStorage.setItem(LAST_BOX, v);
			else localStorage.removeItem(LAST_BOX);
		} catch (e) {}
	}

	function syncUrl(box) {
		try {
			const u = new URL(window.location.href);
			if (box) u.searchParams.set("box", box);
			else u.searchParams.delete("box");
			window.history.replaceState({}, "", u.toString());
		} catch (e) {}
	}

	function focusSearch() {
		const node = el(".bmi-search")[0];
		if (node) node.focus();
	}

	function scrollToForm() {
		if (window.innerWidth > 980) return;
		const node = document.getElementById("bmi-form-card");
		if (!node) return;
		try {
			node.scrollIntoView({ behavior: "smooth", block: "start" });
		} catch (e) {
			node.scrollIntoView();
		}
	}

	function setMsg(t) {
		S.msg = t || "";
		renderMsg();
	}

	function fillBoxes() {
		const opts = [`<option value="">${__("Pilih box")}</option>`];
		S.boxes.forEach((b) => {
			const bits = [`${b.items} ${__("item")}`];
			if (b.kosong) bits.push(`${b.kosong} ${__("kosong")}`);
			if (b.kurang) bits.push(`${b.kurang} ${__("kurang")}`);
			const nm = b.box_name ? ` ${b.box_name}` : "";
			opts.push(
				`<option value="${esc(b.box)}"${b.box === S.box ? " selected" : ""}>${esc(b.box)}${esc(nm)} \u2014 ${bits.join(", ")}</option>`
			);
		});
		el(".bmi-box").html(opts.join(""));
	}

	function boxName() {
		const b = S.boxes.find((x) => x.box === S.box);
		return b && b.box_name ? b.box_name : "";
	}

	function renderBoxStats() {
		const $s = el(".bmi-stats");
		if (!S.box) return $s.html("");
		const total = S.items.length;
		const kosong = S.items.filter((i) => i.out_of_stock).length;
		const kurang = S.items.filter((i) => !i.out_of_stock && i.actual_qty < i.default_qty).length;
		const tags = [`<span class="bmi-tag"><b>${total}</b> ${__("item")}</span>`];
		if (kosong) tags.push(`<span class="bmi-tag warn"><b>${kosong}</b> ${__("kosong")}</span>`);
		if (kurang) tags.push(`<span class="bmi-tag mid"><b>${kurang}</b> ${__("kurang dari default")}</span>`);
		if (total && !kosong && !kurang) tags.push(`<span class="bmi-tag good">${__("Semua sesuai default")}</span>`);
		$s.html(tags.join(""));
	}

	function renderFilters() {
		const $f = el(".bmi-filters");
		$f.toggle(!!S.box);
		if (!S.box) return $f.html("");
		const q = (S.q || "").trim().toLowerCase();
		const base = S.items.filter(
			(i) => !q || (i.item_code + " " + (i.item_name || "")).toLowerCase().includes(q)
		);
		const counts = {
			all: base.length,
			need: base.filter((i) => i.out_of_stock || i.actual_qty < i.default_qty).length,
			empty: base.filter((i) => i.out_of_stock).length,
		};
		const defs = [
			{ k: "all", t: __("Semua") },
			{ k: "need", t: __("Perlu diisi") },
			{ k: "empty", t: __("Kosong") },
		];
		$f.html(
			defs
				.map(
					(d) =>
						`<button type="button" class="bmi-chip ${S.filter === d.k ? "active" : ""}" data-f="${d.k}" aria-pressed="${S.filter === d.k}">${d.t}<span class="n">${counts[d.k]}</span></button>`
				)
				.join("")
		);
	}

	function renderRows() {
		renderFilters();
		const $rows = el(".bmi-rows");
		el(".bmi-search").prop("disabled", !S.box);
		el(".bmi-pickersub").text(S.box ? `${S.box}${boxName() ? " \u00b7 " + boxName() : ""}` : "");
		if (!S.box) return $rows.html(`<div class="bmi-empty">${__("Pilih box dulu untuk melihat daftar item.")}</div>`);
		if (S.loading)
			return $rows.html(
				`<div class="bmi-sk"></div><div class="bmi-sk"></div><div class="bmi-sk"></div><div class="bmi-sk"></div>`
			);
		if (!S.items.length) return $rows.html(`<div class="bmi-empty">${__("Box ini belum memiliki item.")}</div>`);

		const q = (S.q || "").trim().toLowerCase();
		let list = S.items.filter((i) => !q || (i.item_code + " " + (i.item_name || "")).toLowerCase().includes(q));
		if (S.filter === "need") list = list.filter((i) => i.out_of_stock || i.actual_qty < i.default_qty);
		if (S.filter === "empty") list = list.filter((i) => i.out_of_stock);

		if (!list.length)
			return $rows.html(
				`<div class="bmi-empty">${__("Tidak ada item yang cocok.")}<br><button type="button" class="btn btn-xs btn-default bmi-clearfilter">${__("Bersihkan filter")}</button></div>`
			);

		$rows.html(
			list
				.map((i) => {
					const pct = pctOf(i);
					const color = `var(--${toneOf(i)}-500)`;
					const flash = i.item_code === S.savedItem ? " flash" : "";
					return `<button type="button" class="bmi-row${i.item_code === S.sel ? " sel" : ""}${flash}" data-code="${esc(
						i.item_code
					)}" role="option" aria-selected="${i.item_code === S.sel}">
						<span><span class="nm">${esc(i.item_name || i.item_code)}</span><span class="cd">${esc(
						i.item_code
					)}${i.uom ? " \u00b7 " + esc(i.uom) : ""}</span></span>
						<span class="nums"><b>${i.actual_qty}</b> / ${i.default_qty}<span class="bmi-prog"><i style="width:${pct}%;background:${color}"></i></span></span>
						<span class="flag">${pillOf(i, false)}</span>
					</button>`;
				})
				.join("")
		);
		S.savedItem = "";
	}

	function renderSelected() {
		const i = cur();
		const $s = el(".bmi-sel");
		if (!i) {
			$s
				.removeClass("on")
				.html(`<div class="ph">${__("Belum ada item dipilih. Klik item di daftar sebelah kiri.")}</div>`);
			return;
		}
		const pct = pctOf(i);
		const color = `var(--${toneOf(i)}-500)`;
		$s.addClass("on").html(`
			<div>
				<div class="t1">${esc(i.item_name || i.item_code)}</div>
				<div class="t2">${esc(i.item_code)}${i.uom ? " \u00b7 " + esc(i.uom) : ""} ${pillOf(i, true)}</div>
			</div>
			<div class="nums"><b>${i.actual_qty}</b> / ${i.default_qty}<div class="prog"><i style="width:${pct}%;background:${color}"></i></div></div>`);
	}

	function renderStatus() {
		el(".bmi-seg button").each(function () {
			const s = $(this).data("s");
			$(this)
				.attr("class", s === S.status ? "on " + STATUS[s].k : "")
				.attr("aria-checked", s === S.status);
		});
		el(".bmi-statushint").text(STATUS[S.status].hint);
		el(".bmi-qtywrap").toggle(S.status !== "Stok Kosong");
	}

	function renderPreview() {
		const $p = el(".bmi-preview");
		const i = cur();
		if (!i) return $p.removeClass("bad").html("");
		const uom = i.uom ? " " + esc(i.uom) : "";
		if (S.status === "Stok Kosong") {
			return $p
				.removeClass("bad")
				.html(`${__("Stok")} <b>${i.actual_qty}</b>${uom} <span class="arr">\u2192</span> <b>0</b>${uom}`);
		}
		const max = maxFor(i, S.status);
		const q = qtyVal();
		const after = S.status === "Keluar" ? i.actual_qty - q : i.actual_qty + q;
		const bad = q < 1 || q > max;
		$p.toggleClass("bad", bad).html(
			`${__("Stok")} <b>${i.actual_qty}</b>${uom} <span class="arr">\u2192</span> <b>${after}</b>${uom} <span style="opacity:.7">\u00b7 ${__(
				"maks"
			)} ${max}</span>`
		);
	}

	function problem() {
		if (!S.box) return { t: __("Pilih box dulu."), level: "" };
		const i = cur();
		if (!i) return { t: __("Pilih item dari daftar untuk mulai mencatat."), level: "" };
		if (S.status === "Stok Kosong") return null;
		const q = qtyVal();
		if (q < 1) return { t: __("Jumlah minimal 1."), level: "err" };
		if (S.status === "Keluar" && q > i.actual_qty)
			return { t: __("Jumlah melebihi stok aktual ({0}).", [i.actual_qty]), level: "err" };
		const maxIn = Math.max(i.default_qty - i.actual_qty, 0);
		if (S.status === "Masuk" && q > maxIn)
			return { t: __("Melebihi qty default. Maksimal masuk {0}.", [maxIn]), level: "err" };
		return null;
	}

	function renderMsg() {
		const p = S.msg ? { t: S.msg, level: "err" } : problem();
		el(".bmi-msg")
			.attr("class", "bmi-msg" + (p && p.level ? " " + p.level : ""))
			.text(p ? p.t : "");
		el(".bmi-save").prop("disabled", !!p || !!S.busy);
		return p;
	}

	function renderForm() {
		const i = cur();
		renderSelected();
		renderStatus();
		renderPreview();
		renderMsg();
		el(".bmi-uom").text(i && i.uom ? `(${i.uom})` : "");
		el(".bmi-formsub").text(S.box || __("Belum pilih box"));
	}

	function renderRecent() {
		const $r = el(".bmi-recent");
		el(".bmi-recentsub").text(S.recent.length ? __("{0} entri", [S.recent.length]) : "");
		if (!S.box) return $r.html(`<div class="bmi-empty">${__("Pilih box untuk melihat input Anda hari ini.")}</div>`);
		if (!S.recent.length)
			return $r.html(`<div class="bmi-empty">${__("Belum ada input dari Anda di box ini hari ini.")}</div>`);

		const rows = S.recent.map((r) => {
			const tone = (STATUS[r.status] || {}).pill || "gray";
			const stok =
				r.stock_before === null || r.stock_before === undefined
					? ""
					: `${r.stock_before} <span style="opacity:.6">\u2192</span> <b>${r.stock_after}</b>`;
			const isNew = r.name === S.savedDoc ? ' class="new"' : "";
			return `<tr${isNew}>
				<td class="time">${esc((r.posting_time || "").slice(0, 5))}</td>
				<td><a href="/app/mutasi-stok-box-bmhp/${encodeURIComponent(r.name)}" class="it">${esc(
				r.item_name || r.item_code
			)}</a><div class="cd">${esc(r.item_code)}</div></td>
				<td><span class="indicator-pill ${tone}">${esc(r.status)}</span></td>
				<td class="r stok">${stok}</td>
				<td class="note" title="${esc(r.notes || "")}">${esc(r.notes || "\u2014")}</td>
				<td><button type="button" class="btn btn-xs btn-default bmi-again" data-name="${esc(
					r.name
				)}">${__("Ulangi")}</button></td>
			</tr>`;
		});

		$r.html(`<table class="bmi-t"><thead><tr>
			<th>${__("Jam")}</th><th>${__("Item")}</th><th>${__("Status")}</th>
			<th class="r">${__("Stok")}</th><th>${__("Catatan")}</th><th></th>
		</tr></thead><tbody>${rows.join("")}</tbody></table>`);
		S.savedDoc = "";
	}

	function setStatus(s, silent) {
		S.status = s;
		if (!silent) S.msg = "";
		renderStatus();
		renderPreview();
		renderMsg();
	}

	function selectItem(code, opts) {
		S.sel = code || "";
		S.msg = "";
		el(".bmi-qty").val(1);
		const i = cur();
		if (i && S.status === "Keluar" && i.actual_qty <= 0) setStatus("Masuk", true);
		renderRows();
		renderForm();
		if (code && opts && opts.scroll) scrollToForm();
	}

	function resetForm() {
		el(".bmi-qty").val(1);
		el(".bmi-notes").val("");
		S.sel = "";
		S.msg = "";
		renderRows();
		renderForm();
		focusSearch();
	}

	function save() {
		S.msg = "";
		if (renderMsg()) return;
		const item = cur();
		const status = S.status;
		const qty = status === "Stok Kosong" ? 0 : qtyVal();
		const notes = (el(".bmi-notes").val() || "").trim();
		S.busy = true;
		renderMsg();
		frappe.call({
			method: M + "save_mutasi",
			args: { box: S.box, item_code: S.sel, status, qty, notes },
			callback: (r) => {
				S.busy = false;
				const d = r.message || {};
				S.items = d.items || S.items;
				S.recent = d.recent || S.recent;
				S.savedDoc = d.name || "";
				S.savedItem = item.item_code;
				frappe.show_alert(
					{
						message:
							status === "Stok Kosong"
								? __("{0} ditandai kosong", [item.item_code])
								: __("{0}: {1} {2} tersimpan", [item.item_code, status, qty]),
						indicator: "green",
					},
					4
				);
				S.sel = "";
				el(".bmi-qty").val(1);
				el(".bmi-notes").val("");
				renderRows();
				renderRecent();
				renderBoxStats();
				renderForm();
				refreshBoxes();
				focusSearch();
			},
			error: () => {
				S.busy = false;
				setMsg(__("Gagal menyimpan. Periksa pesan di layar."));
			},
		});
	}

	function repeat(name) {
		const r = S.recent.find((x) => x.name === name);
		if (!r) return;
		if (!S.items.some((i) => i.item_code === r.item_code))
			return setMsg(__("Item ini tidak lagi ada di box."));
		selectItem(r.item_code);
		setStatus(r.status);
		if (r.status !== "Stok Kosong") el(".bmi-qty").val(Math.max(r.qty || 1, 1));
		el(".bmi-notes").val(r.notes || "");
		renderPreview();
		renderMsg();
		scrollToForm();
	}

	function loadBox() {
		S.savedItem = "";
		if (!S.box) {
			S.items = [];
			S.recent = [];
			S.sel = "";
			renderRows();
			renderRecent();
			renderBoxStats();
			renderForm();
			return;
		}
		S.loading = true;
		renderRows();
		frappe.call({
			method: M + "get_box_state",
			args: { box: S.box },
			callback: (r) => {
				const d = r.message || {};
				S.loading = false;
				S.items = d.items || [];
				S.recent = d.recent || [];
				if (!cur()) S.sel = "";
				renderRows();
				renderBoxStats();
				renderRecent();
				renderForm();
			},
			error: () => {
				S.loading = false;
				renderRows();
				setMsg(__("Gagal memuat isi box. Coba muat ulang."));
			},
		});
	}

	function refreshBoxes() {
		frappe.call({
			method: M + "get_boxes",
			callback: (r) => {
				S.boxes = r.message || [];
				fillBoxes();
			},
		});
	}

	function loadBoxes() {
		frappe.call({
			method: M + "get_boxes",
			callback: (r) => {
				S.boxes = r.message || [];
				const last = readLastBox();
				if (!S.box && last && S.boxes.some((b) => b.box === last)) S.box = last;
				fillBoxes();
				renderBoxStats();
				loadBox();
			},
			error: () => setMsg(__("Gagal memuat daftar box.")),
		});
	}

	$root.on("change", ".bmi-box", function () {
		S.box = $(this).val() || "";
		S.sel = "";
		S.msg = "";
		writeLastBox(S.box);
		syncUrl(S.box);
		loadBox();
	});
	$root.on("click", ".bmi-row", function () {
		selectItem($(this).data("code"), { scroll: true });
	});
	$root.on("click", ".bmi-chip", function () {
		S.filter = $(this).data("f");
		renderRows();
	});
	$root.on("click", ".bmi-clearfilter", function () {
		S.filter = "all";
		S.q = "";
		el(".bmi-search").val("");
		renderRows();
	});
	$root.on("input", ".bmi-search", function () {
		S.q = $(this).val();
		renderRows();
	});
	$root.on("click", ".bmi-seg button", function () {
		setStatus($(this).data("s"));
	});
	$root.on("input", ".bmi-qty", () => {
		renderPreview();
		renderMsg();
	});
	$root.on("click", ".bmi-minus", () => {
		el(".bmi-qty").val(Math.max(1, qtyVal() - 1));
		renderPreview();
		renderMsg();
	});
	$root.on("click", ".bmi-plus", () => {
		el(".bmi-qty").val(qtyVal() + 1);
		renderPreview();
		renderMsg();
	});
	$root.on("click", ".bmi-max", () => {
		const i = cur();
		if (!i) return;
		el(".bmi-qty").val(Math.max(maxFor(i, S.status), 1));
		renderPreview();
		renderMsg();
	});
	$root.on("click", ".bmi-save", save);
	$root.on("click", ".bmi-reset", resetForm);
	$root.on("click", ".bmi-again", function () {
		repeat($(this).data("name"));
	});
	$root.on("keydown", ".bmi-qty,.bmi-notes", (e) => {
		if (e.key === "Enter") {
			e.preventDefault();
			save();
		}
	});

	$(document).on("keydown.bmhpinput", function (e) {
		if (e.key !== "/" || e.ctrlKey || e.metaKey || e.altKey) return;
		if (!$(wrapper).is(":visible")) return;
		if ($(document.activeElement).is("input,textarea,select")) return;
		e.preventDefault();
		focusSearch();
	});

	try {
		const ub = new URLSearchParams(window.location.search).get("box");
		if (ub) S.box = ub;
	} catch (e) {}

	setStatus("Keluar", true);
	renderRows();
	renderRecent();
	renderForm();
	loadBoxes();

	wrapper._bmhp_reload = function () {
		loadBoxes();
	};
};

frappe.pages["bmhp-input"].on_page_show = function (wrapper) {
	if (!wrapper._bmhp_shown) {
		wrapper._bmhp_shown = true;
		return;
	}
	if (wrapper._bmhp_reload) wrapper._bmhp_reload();
};
