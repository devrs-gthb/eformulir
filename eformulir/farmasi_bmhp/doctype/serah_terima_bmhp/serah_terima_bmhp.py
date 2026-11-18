import frappe
from frappe import _
from frappe.model.document import Document


class SerahTerimaBMHP(Document):
	def validate(self):
		if self.petugas_menyerahkan and self.petugas_menyerahkan == self.petugas_menerima:
			frappe.throw(_("Petugas yang menyerahkan dan menerima harus berbeda"))
		if not self.boxes:
			for box in frappe.get_all("BMHP Box", filters={"enabled": 1}, pluck="name", order_by="name"):
				self.append("boxes", {"box": box})
		self.refresh_rows()

	def refresh_rows(self):
		for row in self.boxes:
			cnt, dflt, act, diff = frappe.db.sql(
				"""select count(*), ifnull(sum(default_qty), 0), ifnull(sum(actual_qty), 0),
				ifnull(sum(abs(ifnull(actual_qty, 0) - default_qty)), 0)
				from `tabBMHP Box Item` where parent = %s and parenttype = 'BMHP Box'""",
				row.box,
			)[0]
			row.jumlah_item, row.total_default, row.total_actual, row.total_selisih = cnt, dflt, act, diff

	def before_submit(self):
		self.refresh_rows()
		for row in self.boxes:
			if not row.sudah_dicek:
				frappe.throw(_("Baris {0}: box {1} belum dicek").format(row.idx, row.box))
			if row.total_selisih and not row.catatan:
				frappe.throw(_("Baris {0}: box {1} ada selisih {2}. Isi catatan.").format(row.idx, row.box, row.total_selisih))
