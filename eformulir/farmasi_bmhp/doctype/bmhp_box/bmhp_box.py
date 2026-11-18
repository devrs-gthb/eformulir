import frappe
from frappe import _
from frappe.model.document import Document


class BMHPBox(Document):
	def validate(self):
		seen = set()
		for row in self.items:
			row.item_code = (row.item_code or "").strip().upper()
			if row.item_code in seen:
				frappe.throw(_("Baris {0}: kode item {1} duplikat di box ini").format(row.idx, row.item_code))
			seen.add(row.item_code)

			if row.default_qty is None or row.default_qty < 0:
				frappe.throw(_("Baris {0}: qty default tidak boleh kosong atau negatif").format(row.idx))

			# Stok aktual hanya boleh berubah lewat Mutasi Stok Box BMHP.
			# Baris lama selalu mengambil nilai dari database agar form lama tidak menimpa stok.
			db = None
			if row.name:
				db = frappe.db.get_value("BMHP Box Item", row.name, ["actual_qty", "out_of_stock"], as_dict=True)
			if db:
				row.actual_qty = db.actual_qty
				row.out_of_stock = db.out_of_stock
			elif row.actual_qty is None:
				row.actual_qty = row.default_qty
				row.out_of_stock = 0

			row.balance_qty = (row.default_qty or 0) - (row.actual_qty or 0)
			if row.balance_qty < 0:
				frappe.msgprint(
					_("Baris {0}: qty default lebih kecil dari stok aktual ({1}).").format(row.idx, row.actual_qty),
					indicator="orange",
				)

		self.total_item = len(self.items)
		self.total_default = sum((r.default_qty or 0) for r in self.items)
		self.total_actual = sum((r.actual_qty or 0) for r in self.items)


def refresh_totals(box):
	"""Hitung ulang ringkasan box. Memperbarui `modified` agar form lama terdeteksi kedaluwarsa."""
	cnt, dflt, act = frappe.db.sql(
		"""select count(*), ifnull(sum(default_qty), 0), ifnull(sum(actual_qty), 0)
		from `tabBMHP Box Item` where parent = %s and parenttype = 'BMHP Box'""",
		box,
	)[0]
	frappe.db.set_value(
		"BMHP Box", box, {"total_item": cnt, "total_default": dflt, "total_actual": act}
	)
