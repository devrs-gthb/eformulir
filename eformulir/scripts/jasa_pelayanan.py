# Copyright (c) 2027, Instalasi Rawat Jalan and contributors
# For license information, please see license.txt

"""Setup Item Group dan Item jasa pelayanan per kelompok staf.

Contoh pemakaian:
    bench --site site1.localhost execute eformulir.scripts.jasa_pelayanan.sync_jasa_pelayanan
    bench --site site1.localhost execute eformulir.scripts.jasa_pelayanan.sync_jasa_pelayanan --kwargs '{"dry_run": 0}'

dry_run aktif secara default (hanya melaporkan rencana, tidak menulis ke database).
"""

import csv
import os
import re
from collections import Counter

import frappe
from frappe import _
from frappe.utils import sbool

# ---------------------------------------------------------------------------
# Konfigurasi terpusat
# ---------------------------------------------------------------------------

UOM_ITEM = "Tindakan"

GRUP_INDUK = {
	"nama": "Jasa Pelayanan",
	"parent": "All Item Groups",
	"is_group": 1,
}

ITEM_DEFAULT = {
	"stock_uom": UOM_ITEM,
	"is_stock_item": 0,
	"is_sales_item": 0,
	"is_purchase_item": 0,
	"include_item_in_manufacturing": 0,
}

KATEGORI_PERAWAT = [
	"Respirasi",
	"Sirkulasi",
	"Nutrisi dan Cairan",
	"Eliminasi",
	"Aktivitas dan Istirahat",
	"Neurosensori",
	"Reproduksi dan Seksualitas",
	"Nyeri dan Kenyamanan",
	"Integritas Ego",
	"Pertumbuhan dan Perkembangan",
	"Kebersihan Diri",
	"Penyuluhan dan Pembelajaran",
	"Interaksi Sosial",
	"Keamanan dan Proteksi",
]

# Satu-satunya tempat mengatur daftar kelompok staf, prefix kode, dan file CSV.
# Untuk mengisi kelompok lain: cukup tambahkan file CSV sesuai "file_csv"
# (kolom: item_code, item_name, item_group) tanpa mengubah logika script.
KELOMPOK_STAF = [
	{
		"nama": "Tindakan Perawat",
		"parent": GRUP_INDUK["nama"],
		"prefix": "NS",
		"file_csv": "data/perawat_siki.csv",
		"item_groups": KATEGORI_PERAWAT,
		"validasi": {
			"total": 588,
			"per_kategori": {
				"Respirasi": 27,
				"Sirkulasi": 62,
				"Nutrisi dan Cairan": 54,
				"Eliminasi": 26,
				"Aktivitas dan Istirahat": 16,
				"Neurosensori": 25,
				"Reproduksi dan Seksualitas": 21,
				"Nyeri dan Kenyamanan": 21,
				"Integritas Ego": 79,
				"Pertumbuhan dan Perkembangan": 15,
				"Kebersihan Diri": 11,
				"Penyuluhan dan Pembelajaran": 118,
				"Interaksi Sosial": 24,
				"Keamanan dan Proteksi": 89,
			},
		},
	},
	{
		"nama": "Tindakan Fisioterapis",
		"parent": GRUP_INDUK["nama"],
		"prefix": "FT",
		"file_csv": "data/fisioterapis.csv",
		"item_groups": [],
	},
	{
		"nama": "Tindakan Terapis Wicara",
		"parent": GRUP_INDUK["nama"],
		"prefix": "TW",
		"file_csv": "data/terapis_wicara.csv",
		"item_groups": [],
	},
	{
		"nama": "Tindakan Terapi Okupasi",
		"parent": GRUP_INDUK["nama"],
		"prefix": "TO",
		"file_csv": "data/terapi_okupasi.csv",
		"item_groups": [],
	},
	{
		"nama": "Tindakan Terapi Perilaku",
		"parent": GRUP_INDUK["nama"],
		"prefix": "TP",
		"file_csv": "data/terapi_perilaku.csv",
		"item_groups": [],
	},
	{
		"nama": "Tindakan Bidan",
		"parent": GRUP_INDUK["nama"],
		"prefix": "BD",
		"file_csv": "data/bidan.csv",
		"item_groups": [],
	},
	{
		"nama": "Tindakan Terapis Gigi dan Mulut",
		"parent": GRUP_INDUK["nama"],
		"prefix": "TGM",
		"file_csv": "data/terapis_gigi_dan_mulut.csv",
		"item_groups": [],
	},
	{
		"nama": "Tindakan Optometris",
		"parent": GRUP_INDUK["nama"],
		"prefix": "OPT",
		"file_csv": "data/optometris.csv",
		"item_groups": [],
	},
	{
		"nama": "Layanan Administrasi",
		"parent": GRUP_INDUK["nama"],
		"prefix": "ADM",
		"file_csv": "data/administrasi.csv",
		"item_groups": [],
	},
]

KOLOM_WAJIB_CSV = ("item_code", "item_name", "item_group")


# ---------------------------------------------------------------------------
# Util
# ---------------------------------------------------------------------------


def _app_path(*parts):
	return os.path.join(frappe.get_app_path("eformulir"), *parts)


def _norm_nama(nama):
	return " ".join((nama or "").split()).strip().lower()


def _pola_kode(prefix):
	return re.compile(r"^{0}-(\d{{4,}})$".format(re.escape(prefix)))


def _baca_csv(path):
	if not os.path.exists(path):
		return None
	with open(path, newline="", encoding="utf-8-sig") as f:
		reader = csv.DictReader(f)
		kolom = [(c or "").strip() for c in (reader.fieldnames or [])]
		hilang = [c for c in KOLOM_WAJIB_CSV if c not in kolom]
		if hilang:
			raise ValueError(_("CSV {0} tidak memiliki kolom wajib: {1}").format(path, ", ".join(hilang)))
		baris = []
		for idx, row in enumerate(reader, start=2):
			# buang kolom/entri kosong di akhir baris
			if not any((row.get(c) or "").strip() for c in KOLOM_WAJIB_CSV):
				continue
			baris.append(
				{
					"nomor_baris": idx,
					"item_code": (row.get("item_code") or "").strip(),
					"item_name": (row.get("item_name") or "").strip(),
					"item_group": (row.get("item_group") or "").strip(),
				}
			)
	return baris


# ---------------------------------------------------------------------------
# Validasi data sebelum menulis apa pun
# ---------------------------------------------------------------------------


def _validasi_semua_csv():
	"""Baca & validasi seluruh CSV yang ada. Kembalikan (data_per_kelompok, error_validasi)."""
	data_per_kelompok = {}
	error = []

	for cfg in KELOMPOK_STAF:
		nama_kelompok = cfg["nama"]
		path = _app_path(cfg["file_csv"])
		try:
			baris = _baca_csv(path)
		except Exception as e:
			error.append("{0}: {1}".format(nama_kelompok, str(e)))
			continue
		if baris is None:
			data_per_kelompok[nama_kelompok] = {"ada": False, "baris": [], "path": path}
			continue

		allowed_groups = list(cfg.get("item_groups") or [nama_kelompok])
		pola = _pola_kode(cfg["prefix"])
		kode_terpakai = Counter()
		nama_terpakai = Counter()

		for b in baris:
			label = "{0} baris {1}".format(nama_kelompok, b["nomor_baris"])
			if not b["item_name"]:
				error.append("{0}: item_name kosong".format(label))
			if not b["item_group"]:
				error.append("{0}: item_group kosong".format(label))
			elif b["item_group"] not in allowed_groups:
				error.append(
					"{0}: item_group '{1}' tidak dikenal (pilihan: {2})".format(
						label, b["item_group"], ", ".join(allowed_groups)
					)
				)
			if b["item_code"]:
				if not pola.match(b["item_code"]):
					error.append(
						"{0}: item_code '{1}' harus berformat {2}-####".format(
							label, b["item_code"], cfg["prefix"]
						)
					)
				kode_terpakai[b["item_code"]] += 1
			if b["item_name"]:
				nama_terpakai[_norm_nama(b["item_name"])] += 1

		kode_ganda = {k: v for k, v in kode_terpakai.items() if v > 1}
		if kode_ganda:
			error.append(
				"{0}: kode ganda: {1}".format(
					nama_kelompok, ", ".join("{0} ({1}x)".format(k, v) for k, v in sorted(kode_ganda.items()))
				)
			)

		validasi = cfg.get("validasi") or {}
		if validasi:
			total_harus = validasi.get("total")
			if total_harus is not None and len(baris) != total_harus:
				error.append(
					"{0}: jumlah total {1}, seharusnya {2}".format(nama_kelompok, len(baris), total_harus)
				)
			harus_per_kategori = validasi.get("per_kategori") or {}
			if harus_per_kategori:
				aktual = Counter(b["item_group"] for b in baris)
				semua_kategori = sorted(set(aktual) | set(harus_per_kategori))
				for kat in semua_kategori:
					if aktual.get(kat, 0) != harus_per_kategori.get(kat, 0):
						error.append(
							"{0} kategori {1}: jumlah {2}, seharusnya {3}".format(
								nama_kelompok, kat, aktual.get(kat, 0), harus_per_kategori.get(kat, 0)
							)
						)

		data_per_kelompok[nama_kelompok] = {
			"ada": True,
			"baris": baris,
			"path": path,
			"nama_ganda": {k: v for k, v in nama_terpakai.items() if v > 1},
		}

	# Kode ganda lintas file/kelompok
	semua_kode = Counter()
	for info in data_per_kelompok.values():
		for b in info["baris"]:
			if b["item_code"]:
				semua_kode[b["item_code"]] += 1
	lintas_ganda = {k: v for k, v in semua_kode.items() if v > 1}
	if lintas_ganda:
		error.append(
			"Kode ganda lintas CSV: {0}".format(
				", ".join("{0} ({1}x)".format(k, v) for k, v in sorted(lintas_ganda.items()))
			)
		)

	return data_per_kelompok, error


# ---------------------------------------------------------------------------
# Perencanaan
# ---------------------------------------------------------------------------


def _ambil_item_lama():
	items = frappe.get_all(
		"Item",
		fields=["name", "item_name", "item_group"],
		limit_page_length=0,
	)
	by_code = {i["name"]: i for i in items}
	by_name = {}
	for i in items:
		by_name.setdefault(_norm_nama(i["item_name"]), []).append(i)
	return by_code, by_name


def _max_nomor_prefix(items, prefix):
	pola = _pola_kode(prefix)
	nilai = 0
	for i in items:
		m = pola.match(i["name"] or "")
		if m:
			nilai = max(nilai, int(m.group(1)))
	return nilai


def _rencanakan_item(data_per_kelompok, item_lama_by_code, item_lama_by_name):
	"""Tentukan aksi tiap baris CSV tanpa menulis ke database."""
	rencana = []  # untuk dibuat / akan dibuat
	dilewati = []  # dict {item_code, item_name, alasan}
	gagal = []  # dict {item_code, item_name, alasan}

	# kode item yang sudah ada (DB + CSV) per prefix untuk pembuatan kode baru
	item_lama = list(item_lama_by_code.values())
	kode_dipakai = set(item_lama_by_code.keys())

	# kumpulkan kode eksplisit dari semua CSV supaya generator tidak bentrok
	for cfg in KELOMPOK_STAF:
		info = data_per_kelompok.get(cfg["nama"]) or {}
		for b in info.get("baris", []):
			if b["item_code"]:
				kode_dipakai.add(b["item_code"])

	nama_dipakai_di_run = {}

	for cfg in KELOMPOK_STAF:
		nama_kelompok = cfg["nama"]
		info = data_per_kelompok.get(nama_kelompok) or {"ada": False, "baris": []}
		if not info.get("ada"):
			continue

		prefix = cfg["prefix"]
		pola = _pola_kode(prefix)
		next_num = _max_nomor_prefix(item_lama, prefix)
		for k in list(kode_dipakai):
			m = pola.match(k)
			if m:
				next_num = max(next_num, int(m.group(1)))

		allowed_groups = list(cfg.get("item_groups") or [nama_kelompok])
		nama_ganda = info.get("nama_ganda") or {}

		for b in info["baris"]:
			code = b["item_code"]
			name = b["item_name"]
			group = b["item_group"]
			norm_name = _norm_nama(name)

			if not code:
				next_num += 1
				code = "{0}-{1:04d}".format(prefix, next_num)
				while code in kode_dipakai:
					next_num += 1
					code = "{0}-{1:04d}".format(prefix, next_num)
				kode_dipakai.add(code)

			if not name:
				gagal.append({"item_code": code, "item_name": name, "alasan": "item_name kosong"})
				continue
			if not group:
				gagal.append({"item_code": code, "item_name": name, "alasan": "item_group kosong"})
				continue
			if group not in allowed_groups:
				gagal.append(
					{
						"item_code": code,
						"item_name": name,
						"alasan": "item_group '{0}' tidak dikenal".format(group),
					}
				)
				continue
			if nama_ganda.get(norm_name, 0) > 1:
				gagal.append(
					{
						"item_code": code,
						"item_name": name,
						"alasan": "nama ganda di CSV",
					}
				)
				continue
			if norm_name in nama_dipakai_di_run:
				gagal.append(
					{
						"item_code": code,
						"item_name": name,
						"alasan": "nama sudah direncanakan dari baris CSV lain ({0})".format(
							nama_dipakai_di_run[norm_name]
						),
					}
				)
				continue

			if code in item_lama_by_code:
				item = item_lama_by_code[code]
				if _norm_nama(item.get("item_name")) == norm_name:
					dilewati.append(
						{"item_code": code, "item_name": name, "alasan": "Item sudah ada"}
					)
				else:
					gagal.append(
						{
							"item_code": code,
							"item_name": name,
							"alasan": "kode sudah dipakai Item lain: {0}".format(item.get("item_name")),
						}
					)
				continue

			if norm_name in item_lama_by_name:
				item = item_lama_by_name[norm_name][0]
				dilewati.append(
					{
						"item_code": code,
						"item_name": name,
						"alasan": "nama sudah ada sebagai Item {0}".format(item["name"]),
					}
				)
				continue

			nama_dipakai_di_run[norm_name] = code
			rencana.append(
				{
					"item_code": code,
					"item_name": name,
					"item_group": group,
					"kelompok": nama_kelompok,
				}
			)

	return rencana, dilewati, gagal


# ---------------------------------------------------------------------------
# Pembuatan Item Group & UOM
# ---------------------------------------------------------------------------


def _pastikan_item_group(nama, parent, is_group, dry_run, log):
	if frappe.db.exists("Item Group", nama):
		doc = frappe.get_doc("Item Group", nama)
		if (doc.parent_item_group or "") != parent or int(doc.is_group or 0) != int(is_group):
			log["dilewati"].append(
				{
					"nama": nama,
					"alasan": "Item Group sudah ada dengan parent/is_group berbeda (tidak diubah)",
				}
			)
		else:
			log["dilewati"].append({"nama": nama, "alasan": "Item Group sudah ada"})
		return
	if dry_run:
		log["akan_dibuat"].append({"nama": nama, "parent": parent, "is_group": int(is_group)})
		return
	try:
		frappe.get_doc(
			{
				"doctype": "Item Group",
				"item_group_name": nama,
				"parent_item_group": parent,
				"is_group": int(is_group),
			}
		).insert(ignore_permissions=True)
		log["dibuat"].append({"nama": nama, "parent": parent, "is_group": int(is_group)})
	except Exception as e:
		log["gagal"].append({"nama": nama, "alasan": str(e)})


def _pastikan_uom(dry_run):
	if frappe.db.exists("UOM", UOM_ITEM):
		return {"nama": UOM_ITEM, "status": "sudah_ada"}
	if dry_run:
		return {"nama": UOM_ITEM, "status": "akan_dibuat"}
	try:
		frappe.get_doc({"doctype": "UOM", "uom_name": UOM_ITEM}).insert(ignore_permissions=True)
		return {"nama": UOM_ITEM, "status": "dibuat"}
	except Exception as e:
		return {"nama": UOM_ITEM, "status": "gagal", "alasan": str(e)}


# ---------------------------------------------------------------------------
# Entry point
# ---------------------------------------------------------------------------


@frappe.whitelist()
def sync_jasa_pelayanan(dry_run=1):
	"""Buat Item Group jasa pelayanan & Item dari CSV.

	Args:
		dry_run: 1/True (default) hanya validasi & laporkan rencana; 0/False eksekusi.
	"""
	dry_run = sbool(dry_run)

	data_per_kelompok, error_validasi = _validasi_semua_csv()
	if error_validasi:
		pesan = "Validasi data gagal, tidak ada perubahan yang dilakukan:\n- " + "\n- ".join(
			error_validasi
		)
		frappe.throw(pesan, title=_("Validasi CSV jasa pelayanan gagal"))

	item_lama_by_code, item_lama_by_name = _ambil_item_lama()
	rencana, dilewati, gagal = _rencanakan_item(
		data_per_kelompok, item_lama_by_code, item_lama_by_name
	)

	# Rencana Item Group (dibuat bertahap: induk -> kelompok staf -> sub-kategori)
	log_group = {"dibuat": [], "akan_dibuat": [], "dilewati": [], "gagal": []}
	_pastikan_item_group(
		GRUP_INDUK["nama"], GRUP_INDUK["parent"], GRUP_INDUK["is_group"], dry_run, log_group
	)
	for cfg in KELOMPOK_STAF:
		kelompok = cfg["nama"]
		sub_groups = cfg.get("item_groups") or []
		_pastikan_item_group(
			kelompok,
			cfg.get("parent") or GRUP_INDUK["nama"],
			1 if sub_groups else 0,
			dry_run,
			log_group,
		)
		for sub in sub_groups:
			_pastikan_item_group(sub, kelompok, 0, dry_run, log_group)

	uom_info = _pastikan_uom(dry_run)

	item_dibuat = []
	item_gagal = list(gagal)
	if dry_run:
		item_akan_dibuat = list(rencana)
	else:
		item_akan_dibuat = []
		for r in rencana:
			try:
				frappe.get_doc(
					{
						"doctype": "Item",
						"item_code": r["item_code"],
						"item_name": r["item_name"],
						"item_group": r["item_group"],
						**ITEM_DEFAULT,
					}
				).insert(ignore_permissions=True)
				item_dibuat.append(r)
			except Exception as e:
				item_gagal.append(
					{
						"item_code": r["item_code"],
						"item_name": r["item_name"],
						"alasan": str(e),
					}
				)
		frappe.db.commit()

	alasan_dilewati = Counter(x["alasan"] for x in dilewati)
	alasan_gagal = Counter(x["alasan"] for x in item_gagal)
	hasil = {
		"dry_run": bool(dry_run),
		"site": frappe.local.site,
		"uom": uom_info,
		"item_group": {
			"dibuat": len(log_group["dibuat"]),
			"akan_dibuat": len(log_group["akan_dibuat"]),
			"dilewati": len(log_group["dilewati"]),
			"gagal": len(log_group["gagal"]),
			"daftar_akan_dibuat": [x["nama"] for x in log_group["akan_dibuat"]],
			"daftar_dibuat": [x["nama"] for x in log_group["dibuat"]],
			"rincian_dilewati": log_group["dilewati"],
			"rincian_gagal": log_group["gagal"],
		},
		"item": {
			"dibuat": len(item_dibuat),
			"akan_dibuat": len(item_akan_dibuat),
			"dilewati": len(dilewati),
			"gagal": len(item_gagal),
			"alasan_dilewati": dict(alasan_dilewati),
			"alasan_gagal": dict(alasan_gagal),
			"contoh_dibuat": [x["item_code"] for x in (item_dibuat or item_akan_dibuat)[:10]],
			"contoh_dilewati": dilewati[:10],
			"contoh_gagal": item_gagal[:10],
		},
		"kelompok_csv": {
			cfg["nama"]: (
				"ada (%d baris)" % len(data_per_kelompok[cfg["nama"]]["baris"])
				if data_per_kelompok[cfg["nama"]]["ada"]
				else "dilewati (CSV belum ada)"
			)
			for cfg in KELOMPOK_STAF
		},
		"ringkasan": {
			"dibuat": len(item_dibuat) + len(log_group["dibuat"]),
			"akan_dibuat": len(item_akan_dibuat) + len(log_group["akan_dibuat"]),
			"dilewati": len(dilewati) + len(log_group["dilewati"]),
			"gagal": len(item_gagal) + len(log_group["gagal"]),
			"uom_status": uom_info.get("status"),
		},
	}
	return hasil
