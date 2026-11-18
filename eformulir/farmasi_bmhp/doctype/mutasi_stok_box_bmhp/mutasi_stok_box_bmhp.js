frappe.ui.form.on("Mutasi Stok Box BMHP", {
	setup(frm) {
		frm.set_query("box", () => ({ filters: { enabled: 1 } }));
	},

	refresh(frm) {
		if (frm.doc.docstatus === 0 && frm.doc.box) frm.trigger("load_items");
	},

	box(frm) {
		frm.set_value("item_code", "");
		frm.trigger("load_items");
	},

	item_code(frm) {
		frm.trigger("show_stock");
	},

	load_items(frm) {
		frm._rows = {};
		const ctrl = frm.fields_dict.item_code;

		const apply = (opts) => {
			ctrl.df.options = opts;
			if (ctrl.set_data) ctrl.set_data(opts);
			else frm.refresh_field("item_code");
		};

		if (!frm.doc.box) {
			apply([]);
			return;
		}

		frappe.db.get_doc("BMHP Box", frm.doc.box).then((doc) => {
			const opts = (doc.items || []).map((r) => {
				frm._rows[r.item_code] = r;
				return {
					value: r.item_code,
					label: `${r.item_code} - ${r.item_name}`,
					description: `Stok ${r.actual_qty} dari default ${r.default_qty} ${r.uom || ""}`,
				};
			});
			apply(opts);
			frm.trigger("show_stock");
		});
	},

	show_stock(frm) {
		const r = (frm._rows || {})[frm.doc.item_code];
		frm.set_df_property(
			"item_code",
			"description",
			r ? `Stok aktual ${r.actual_qty} dari default ${r.default_qty} ${r.uom || ""}` : ""
		);
	},
});