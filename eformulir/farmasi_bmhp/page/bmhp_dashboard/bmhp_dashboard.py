import frappe
from frappe import _
from frappe.utils import add_days, get_first_day, getdate, nowdate


@frappe.whitelist()
def get_dashboard(from_date=None, to_date=None):
	frappe.has_permission("BMHP Box", "read", throw=True)
	from_date = getdate(from_date or get_first_day(nowdate()))
	to_date = getdate(to_date or nowdate())
	rng = (from_date, to_date)

	item_keluar = frappe.db.sql(
		"""select box, item_code, item_name, sum(qty) as qty, count(*) as kali
		from `tabMutasi Stok Box BMHP`
		where docstatus = 1 and status = 'Keluar' and posting_date between %s and %s
		group by box, item_code, item_name order by qty desc limit 50""",
		rng,
		as_dict=True,
	)
	per_box = frappe.db.sql(
		"""select box, sum(qty) as qty, count(*) as kali
		from `tabMutasi Stok Box BMHP`
		where docstatus = 1 and status = 'Keluar' and posting_date between %s and %s
		group by box order by qty desc""",
		rng,
		as_dict=True,
	)
	stok = frappe.db.sql(
		"""select p.name as box, i.item_code, i.item_name, i.uom, i.default_qty, i.actual_qty, i.out_of_stock
		from `tabBMHP Box Item` i join `tabBMHP Box` p on p.name = i.parent
		where p.enabled = 1 and (i.out_of_stock = 1 or i.actual_qty < i.default_qty)
		order by i.out_of_stock desc, p.name, i.item_code""",
		as_dict=True,
	)
	terbaru = frappe.get_all(
		"Mutasi Stok Box BMHP",
		filters={"docstatus": 1, "posting_date": ["between", [from_date, to_date]]},
		fields=["name", "posting_date", "posting_time", "box", "item_code", "item_name", "status", "qty", "entered_by"],
		order_by="creation desc",
		limit=10,
	)
	kosong = sum(1 for r in stok if r.out_of_stock)
	return {
		"from_date": str(from_date),
		"to_date": str(to_date),
		"summary": {
			"total_keluar": sum(r.qty or 0 for r in item_keluar),
			"jumlah_mutasi": frappe.db.count(
				"Mutasi Stok Box BMHP",
				{"docstatus": 1, "posting_date": ["between", [from_date, to_date]]},
			),
			"stok_kosong": kosong,
			"kurang": len(stok) - kosong,
		},
		"item_keluar": item_keluar,
		"per_box": per_box,
		"stok": stok,
		"terbaru": terbaru,
	}


@frappe.whitelist()
def refill(box, item_code):
	"""Isi ulang satu item sampai qty default lewat transaksi Masuk."""
	row = frappe.db.get_value(
		"BMHP Box Item",
		{"parent": box, "parenttype": "BMHP Box", "item_code": item_code},
		["default_qty", "actual_qty"],
		as_dict=True,
	)
	if not row:
		frappe.throw(_("Item {0} tidak ada di box {1}").format(item_code, box))
	qty = (row.default_qty or 0) - (row.actual_qty or 0)
	if qty <= 0:
		frappe.throw(_("Stok {0} di box {1} sudah penuh").format(item_code, box))

	doc = frappe.new_doc("Mutasi Stok Box BMHP")
	doc.update(
		{
			"box": box,
			"item_code": item_code,
			"status": "Masuk",
			"qty": qty,
			"posting_date": nowdate(),
			"notes": "Isi ulang dari dashboard",
		}
	)
	doc.insert()
	doc.submit()
	return doc.name
