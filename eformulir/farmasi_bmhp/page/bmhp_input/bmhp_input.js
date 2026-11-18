frappe.pages["bmhp-input"].on_page_load = function (wrapper) {
	const page = frappe.ui.make_app_page({
		parent: wrapper,
		title: __("Input mutasi BMHP"),
		single_column: true,
	});
	const M = "eformulir.farmasi_bmhp.page.bmhp_input.bmhp_input.";
	const esc = frappe.utils.escape_html;
	const S = { boxes: [], box: "", items: [], recent: [], sel: "", status: "Keluar", qty: 1, q: "" };

	page.add_menu_item(__("Dashboard"), () => frappe.set_route("bmhp-dashboard"));
	page.add_menu_item(__("Riwayat mutasi"), () => frappe.set_route("List", "Mutasi Stok Box BMHP"));
	page.set_secondary_action(__("Refresh"), () => (S.box ? loadBox() : loadBoxes()), "refresh");

	const css = `<style>
	.bmi{padding:6px 4px 28px;max-width:1100px}
	.bmi-grid{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.2fr);gap:12px;margin-bottom:12px}
	@media(max-width:820px){.bmi-grid{grid-template-columns:1fr}}
	.bmi-card{background:var(--card-bg);border:1px solid var(--border-color);border-radius:12px;padding:16px}
	.bmi-card .hd{display:flex;justify-content:space-between;align-items:center;font-weight:600;font-size:13px;margin-bottom:10px;gap:8px}
	.bmi .f{margin-bottom:14px}
	.bmi .f>label{display:block;font-size:12px;color:var(--text-muted);margin-bottom:5px}
	.bmi select,.bmi input.form-control{width:100%}
	.bmi .info{font-size:12px;color:var(--text-muted);margin:-6px 0 14px;min-height:18px}
	.bmi .seg{display:flex;gap:8px}
	.bmi .seg button{flex:1;padding:10px 6px;font-size:13px;border:1px solid var(--border-color);border-radius:8px;background:var(--card-bg);color:var(--text-color);cursor:pointer}
	.bmi .seg button.on-k{background:var(--orange-100,#fdf1e0);border-color:var(--orange-500,#e8943a);color:var(--orange-700,#8a4b05);font-weight:600}
	.bmi .seg button.on-m{background:var(--green-100,#e3f5ea);border-color:var(--green-500,#38a169);color:var(--green-700,#1f6b40);font-weight:600}
	.bmi .seg button.on-s{background:var(--red-100,#fde8e8);border-color:var(--red-500,#e24c4c);color:var(--red-700,#9b1c1c);font-weight:600}
	.bmi .qty{display:flex;gap:8px;align-items:center}
	.bmi .qty button{width:40px;height:36px;border:1px solid var(--border-color);border-radius:8px;background:var(--card-bg);color:var(--text-color);font-size:18px;cursor:pointer}
	.bmi .qty input{text-align:center;font-weight:600}
	.bmi .qty .full{width:auto;padding:0 12px;font-size:12px}
	.bmi .msg{min-height:20px;font-size:13px;margin-bottom:10px}
	.bmi .msg.err{color:var(--red-600)}
	.bmi .msg.ok{color:var(--green-600)}
	.bmi .acts{display:flex;gap:8px}
	.bmi .acts .btn-primary{flex:1;padding:9px}
	.bmi .search{margin-bottom:8px}
	.bmi .rows{max-height:430px;overflow-y:auto;margin:0 -6px}
	.bmi .row-i{display:grid;grid-template-columns:minmax(0,1fr) 92px 66px;gap:10px;align-items:center;padding:8px 10px;border-radius:8px;cursor:pointer;border:1px solid transparent}
	.bmi .row-i:hover{background:var(--control-bg)}
	.bmi .row-i.sel{background:var(--control-bg);border-color:var(--border-color)}
	.bmi .nm{font-weight:500;font-size:13px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
	.bmi .cd{font-size:11px;color:var(--text-muted)}
	.bmi .st{text-align:right;font-size:13px}
	.bmi .prog{height:4px;border-radius:2px;background:var(--control-bg);margin-top:4px}
	.bmi .prog i{display:block;height:100%;border-radius:2px}
	.bmi .empty{padding:24px 8px;text-align:center;color:var(--text-muted);font-size:13px}
	.bmi table{width:100%;border-collapse:collapse;font-size:13px}
	.bmi th{font-size:11px;font-weight:500;color:var(--text-muted);text-align:left;padding:6px 8px}
	.bmi td{padding:8px;border-top:1px solid var(--border-color)}
	.bmi .r{text-align:right!important}
	</style>`;

	const $root = $(`<div class="bmi">${css}
	<div class="bmi-grid">
		<div class="bmi-card">
			<div class="f"><label>${__("Box")}</label><select class="form-control bm-box"></select></div>
			<div class="f"><label>${__("Nama item")}</label><select class="form-control bm-item"></select></div>
			<div class="info bm-info"></div>
			<div class="f"><label>${__("Status")}</label>
				<div class="seg">
					<button data-s="Keluar">${__("Keluar")}</button>
					<button data-s="Masuk">${__("Masuk")}</button>
					<button data-s="Stok Kosong">${__("Stok kosong")}</button>
				</div>
			</div>
			<div class="f bm-qtywrap"><label>${__("Jumlah")} <span class="bm-uom"></span></label>
				<div class="qty">
					<button class="bm-minus" aria-label="${__("Kurangi")}">-</button>
					<input type="number" class="form-control bm-qty" min="1" step="1" value="1">
					<button class="bm-plus" aria-label="${__("Tambah")}">+</button>
					<button class="full bm-full">${__("Isi penuh")}</button>
				</div>
			</div>
			<div class="f"><label>${__("Catatan")}</label><input type="text" class="form-control bm-notes" placeholder="${__("Contoh: dipakai di poli urologi")}"></div>
			<div class="msg bm-msg"></div>
			<div class="acts">
				<button class="btn btn-primary bm-save">${__("Simpan")}</button>
				<button class="btn btn-default bm-reset">${__("Kosongkan")}</button>
			</div>
		</div>
		<div class="bmi-card">
			<div class="hd"><span class="bm-boxtitle">${__("Isi box")}</span><span class="text-muted small bm-boxsum"></span></div>
			<input type="text" class="form-control search bm-search" placeholder="${__("Cari kode atau nama item")}">
			<div class="rows bm-rows"></div>
		</div>
	</div>
	<div class="bmi-card">
		<div class="hd"><span>${__("Input saya hari ini")}</span></div>
		<div class="bm-recent"></div>
	</div></div>`).appendTo(page.main);

	const el = (sel) => $root.find(sel);
	const cur = () => S.items.find((i) => i.item_code === S.sel);
	const setMsg = (t, cls) => el(".bm-msg").attr("class", "msg bm-msg " + (cls || "")).text(t || "");
	const PILL = { Keluar: "orange", Masuk: "green", "Stok Kosong": "red" };

	function fillBoxes() {
		const o = [`<option value="">${__("Pilih box")}</option>`].concat(
			S.boxes.map((b) => {
				const extra = b.kosong ? ` - ${b.kosong} ${__("kosong")}` : b.kurang ? ` - ${b.kurang} ${__("kurang")}` : "";
				return `<option value="${esc(b.box)}" ${b.box === S.box ? "selected" : ""}>${esc(b.box)}${b.box_name ? " " + esc(b.box_name) : ""} (${b.items} ${__("item")}${extra})</option>`;
			})
		);
		el(".bm-box").html(o.join(""));
	}

	function fillItems() {
		const o = [`<option value="">${__("Pilih item")}</option>`].concat(
			S.items.map((i) => `<option value="${esc(i.item_code)}" ${i.item_code === S.sel ? "selected" : ""}>${esc(i.item_code)} - ${esc(i.item_name)}</option>`)
		);
		el(".bm-item").html(o.join(""));
	}

	function renderRows() {
		const q = (S.q || "").toLowerCase();
		const list = S.items.filter((i) => !q || (i.item_code + " " + i.item_name).toLowerCase().includes(q));
		const kosong = S.items.filter((i) => i.out_of_stock).length;
		const kurang = S.items.filter((i) => !i.out_of_stock && i.actual_qty < i.default_qty).length;
		el(".bm-boxtitle").text(S.box ? `${__("Isi box")} ${S.box}` : __("Isi box"));
		el(".bm-boxsum").text(S.box ? `${S.items.length} ${__("item")}, ${kosong} ${__("kosong")}, ${kurang} ${__("kurang")}` : "");
		if (!S.box) return el(".bm-rows").html(`<div class="empty">${__("Pilih box untuk melihat isinya.")}</div>`);
		if (!list.length) return el(".bm-rows").html(`<div class="empty">${__("Tidak ada item yang cocok.")}</div>`);
		el(".bm-rows").html(
			list
				.map((i) => {
					const pct = i.default_qty ? Math.max(0, Math.min(100, Math.round((i.actual_qty / i.default_qty) * 100))) : 0;
					const color = i.out_of_stock ? "var(--red-500)" : i.actual_qty < i.default_qty ? "var(--orange-500)" : "var(--green-500)";
					const pill = i.out_of_stock
						? `<span class="indicator-pill red">${__("Kosong")}</span>`
						: i.actual_qty < i.default_qty
						? `<span class="indicator-pill orange">${__("Kurang")}</span>`
						: "";
					return `<div class="row-i ${i.item_code === S.sel ? "sel" : ""}" data-code="${esc(i.item_code)}">
						<div><div class="nm">${esc(i.item_name)}</div><div class="cd">${esc(i.item_code)}</div></div>
						<div class="st"><b>${i.actual_qty}</b> / ${i.default_qty} ${esc(i.uom || "")}<div class="prog"><i style="width:${pct}%;background:${color}"></i></div></div>
						<div class="r">${pill}</div></div>`;
				})
				.join("")
		);
	}

	function renderRecent() {
		if (!S.recent.length) return el(".bm-recent").html(`<div class="empty">${__("Belum ada input dari Anda hari ini.")}</div>`);
		el(".bm-recent").html(
			`<table><thead><tr><th>${__("Jam")}</th><th>${__("Item")}</th><th>${__("Status")}</th><th class="r">${__("Qty")}</th></tr></thead><tbody>` +
				S.recent
					.map(
						(r) => `<tr><td>${esc((r.posting_time || "").slice(0, 5))}</td>
						<td><a href="/app/mutasi-stok-box-bmhp/${encodeURIComponent(r.name)}">${esc(r.item_name || r.item_code)}</a> <span class="cd">${esc(r.item_code)}</span></td>
						<td><span class="indicator-pill ${PILL[r.status] || "gray"}">${esc(r.status)}</span></td>
						<td class="r"><b>${r.status === "Stok Kosong" ? "-" : (r.status === "Keluar" ? "-" : "+") + r.qty}</b></td></tr>`
					)
					.join("") +
				"</tbody></table>"
		);
	}

	function updateInfo() {
		const i = cur();
		el(".bm-uom").text(i && i.uom ? `(${i.uom})` : "");
		if (!i) return el(".bm-info").text("");
		const maxOut = i.actual_qty;
		const maxIn = Math.max(i.default_qty - i.actual_qty, 0);
		el(".bm-info").text(`${__("Stok aktual")} ${i.actual_qty} ${__("dari default")} ${i.default_qty} ${i.uom || ""}. ${__("Maksimal keluar")} ${maxOut}, ${__("maksimal masuk")} ${maxIn}.`);
	}

	function setStatus(s) {
		S.status = s;
		const cls = { Keluar: "on-k", Masuk: "on-m", "Stok Kosong": "on-s" };
		el(".seg button").each(function () {
			$(this).attr("class", $(this).data("s") === s ? cls[s] : "");
		});
		el(".bm-qtywrap").toggle(s !== "Stok Kosong");
		el(".bm-full").toggle(s === "Masuk");
		setMsg("");
	}

	function select(code) {
		S.sel = code || "";
		el(".bm-item").val(S.sel);
		renderRows();
		updateInfo();
		setMsg("");
	}

	function validate() {
		const i = cur();
		if (!S.box) return __("Pilih box dulu");
		if (!i) return __("Pilih item dulu");
		if (S.status === "Stok Kosong") return "";
		const q = cint(el(".bm-qty").val());
		if (q < 1) return __("Jumlah minimal 1");
		if (S.status === "Keluar" && q > i.actual_qty) return __("Jumlah melebihi stok aktual ({0})", [i.actual_qty]);
		if (S.status === "Masuk" && q > i.default_qty - i.actual_qty) return __("Melebihi qty default. Maksimal masuk {0}", [Math.max(i.default_qty - i.actual_qty, 0)]);
		return "";
	}

	function cint(v) {
		const n = parseInt(v, 10);
		return isNaN(n) ? 0 : n;
	}

	function resetForm() {
		el(".bm-qty").val(1);
		el(".bm-notes").val("");
		select("");
		setMsg("");
	}

	function save() {
		const err = validate();
		if (err) return setMsg(err, "err");
		const i = cur();
		frappe.call({
			method: M + "save_mutasi",
			freeze: true,
			args: {
				box: S.box,
				item_code: S.sel,
				status: S.status,
				qty: S.status === "Stok Kosong" ? 0 : cint(el(".bm-qty").val()),
				notes: el(".bm-notes").val(),
			},
			callback: (r) => {
				const d = r.message || {};
				S.items = d.items || S.items;
				S.recent = d.recent || S.recent;
				frappe.show_alert({ message: __("Tersimpan: {0} {1}", [i.item_code, S.status]), indicator: "green" });
				fillItems();
				resetForm();
				renderRecent();
				loadBoxes(true);
			},
			error: () => setMsg(__("Gagal menyimpan. Periksa pesan di layar."), "err"),
		});
	}

	function loadBox() {
		if (!S.box) {
			S.items = [];
			S.recent = [];
			fillItems();
			renderRows();
			renderRecent();
			return;
		}
		frappe.call({
			method: M + "get_box_state",
			args: { box: S.box },
			callback: (r) => {
				const d = r.message || {};
				S.items = d.items || [];
				S.recent = d.recent || [];
				if (!cur()) S.sel = "";
				fillItems();
				renderRows();
				renderRecent();
				updateInfo();
			},
		});
	}

	function loadBoxes(keep) {
		frappe.call({
			method: M + "get_boxes",
			callback: (r) => {
				S.boxes = r.message || [];
				if (!keep) {
					try {
						const last = localStorage.getItem("bmhp_last_box");
						if (last && S.boxes.some((b) => b.box === last)) S.box = last;
					} catch (e) {}
				}
				fillBoxes();
				if (!keep) loadBox();
			},
		});
	}

	$root.on("change", ".bm-box", function () {
		S.box = $(this).val();
		S.sel = "";
		try {
			localStorage.setItem("bmhp_last_box", S.box);
		} catch (e) {}
		setMsg("");
		loadBox();
	});
	$root.on("change", ".bm-item", function () {
		select($(this).val());
	});
	$root.on("click", ".row-i", function () {
		select($(this).data("code"));
	});
	$root.on("input", ".bm-search", function () {
		S.q = $(this).val();
		renderRows();
	});
	$root.on("click", ".seg button", function () {
		setStatus($(this).data("s"));
	});
	$root.on("click", ".bm-minus", () => el(".bm-qty").val(Math.max(1, cint(el(".bm-qty").val()) - 1)));
	$root.on("click", ".bm-plus", () => el(".bm-qty").val(cint(el(".bm-qty").val()) + 1));
	$root.on("click", ".bm-full", function () {
		const i = cur();
		if (!i) return setMsg(__("Pilih item dulu"), "err");
		el(".bm-qty").val(Math.max(i.default_qty - i.actual_qty, 1));
	});
	$root.on("click", ".bm-save", save);
	$root.on("click", ".bm-reset", resetForm);
	$root.on("keydown", ".bm-qty,.bm-notes", (e) => {
		if (e.key === "Enter") save();
	});

	setStatus("Keluar");
	renderRows();
	renderRecent();
	loadBoxes();
};
