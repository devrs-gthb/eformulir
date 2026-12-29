import frappe
from frappe.utils import cint, nowdate


@frappe.whitelist()
def get_boxes():
	frappe.has_permission("BMHP Box", "read", throw=True)
	return frappe.db.sql(
		"""select p.name as box, p.box_name,
			count(i.name) as items,
			ifnull(sum(case when i.out_of_stock = 1 then 1 else 0 end), 0) as kosong,
			ifnull(sum(case when i.actual_qty < i.default_qty then 1 else 0 end), 0) as kurang
		from `tabBMHP Box` p
		left join `tabBMHP Box Item` i on i.parent = p.name and i.parenttype = 'BMHP Box'
		where p.enabled = 1
		group by p.name, p.box_name
		order by p.name""",
		as_dict=True,
	)


@frappe.whitelist()
def get_box_state(box):
	frappe.has_permission("BMHP Box", "read", throw=True)
	items = frappe.get_all(
		"BMHP Box Item",
		filters={"parent": box, "parenttype": "BMHP Box"},
		fields=["item_code", "item_name", "uom", "default_qty", "actual_qty", "out_of_stock"],
		order_by="idx",
	)
	recent = frappe.get_all(
		"Mutasi Stok Box BMHP",
		filters={
			"box": box,
			"docstatus": 1,
			"posting_date": nowdate(),
			"entered_by": frappe.session.user,
		},
		fields=[
			"name",
			"posting_time",
			"item_code",
			"item_name",
			"status",
			"qty",
			"uom",
			"notes",
			"stock_before",
			"stock_after",
		],
		order_by="creation desc",
		limit=10,
	)
	return {"items": items, "recent": recent}


@frappe.whitelist()
def save_mutasi(box, item_code, status, qty=None, notes=None):
	doc = frappe.new_doc("Mutasi Stok Box BMHP")
	doc.update(
		{
			"box": box,
			"item_code": item_code,
			"status": status,
			"qty": cint(qty),
			"notes": notes or "",
			"posting_date": nowdate(),
		}
	)
	doc.insert()
	doc.submit()
	state = get_box_state(box)
	state["name"] = doc.name
	return state
