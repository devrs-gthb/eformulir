import frappe
from frappe import _
from frappe.model.document import Document
from frappe.utils import nowtime

from eformulir.farmasi_bmhp.doctype.bmhp_box.bmhp_box import refresh_totals

KELUAR = "Keluar"
MASUK = "Masuk"
KOSONG = "Stok Kosong"


class MutasiStokBoxBMHP(Document):
	def validate(self):
		self.posting_time = self.posting_time or nowtime()
		self.entered_by = self.entered_by or frappe.session.user

		if not frappe.db.get_value("BMHP Box", self.box, "enabled"):
			frappe.throw(_("Box {0} tidak aktif").format(self.box))

		self.apply_checks(self.get_row())

	def before_submit(self):
		# Cek ulang dengan kunci baris agar dua petugas tidak menimpa stok satu sama lain
		self.apply_checks(self.get_row(for_update=True))

	def on_submit(self):
		row = self.get_row(for_update=True)
		actual = row.actual_qty or 0
		if self.status == KELUAR:
			actual -= self.qty
		elif self.status == MASUK:
			actual += self.qty
		self.write_stock(row, actual, force_empty=self.status == KOSONG)

	def on_cancel(self):
		row = self.get_row(for_update=True)
		actual = row.actual_qty or 0
		if self.status == KELUAR:
			actual += self.qty
		elif self.status == MASUK:
			if actual - self.qty < 0:
				frappe.throw(_("Tidak bisa membatalkan: stok aktual {0} lebih kecil dari jumlah masuk {1}").format(actual, self.qty))
			actual -= self.qty
		self.write_stock(row, actual, force_empty=False)

	def get_row(self, for_update=False):
		row = frappe.db.get_value(
			"BMHP Box Item",
			{"parent": self.box, "parenttype": "BMHP Box", "item_code": self.item_code},
			["name", "item_name", "uom", "default_qty", "actual_qty"],
			as_dict=True,
			for_update=for_update,
		)
		if not row:
			frappe.throw(_("Item {0} tidak ada di box {1}").format(self.item_code, self.box))
		return row

	def apply_checks(self, row):
		actual = row.actual_qty or 0
		self.item_name = row.item_name
		self.uom = row.uom
		self.stock_before = actual

		if self.status == KOSONG:
			self.qty = 0
			self.stock_after = actual
			return

		if not self.qty or self.qty < 1:
			frappe.throw(_("Jumlah minimal 1"))
		if self.status == KELUAR:
			if self.qty > actual:
				frappe.throw(_("Jumlah keluar {0} melebihi stok aktual {1}").format(self.qty, actual))
			self.stock_after = actual - self.qty
		elif self.status == MASUK:
			room = (row.default_qty or 0) - actual
			if self.qty > room:
				frappe.throw(_("Jumlah masuk {0} melebihi qty default. Maksimal masuk {1}").format(self.qty, max(room, 0)))
			self.stock_after = actual + self.qty

	def write_stock(self, row, actual, force_empty):
		default = row.default_qty or 0
		empty = 1 if (force_empty or (actual == 0 and default > 0)) else 0
		frappe.db.set_value(
			"BMHP Box Item",
			row.name,
			{"actual_qty": actual, "balance_qty": default - actual, "out_of_stock": empty},
			update_modified=False,
		)
		refresh_totals(self.box)
