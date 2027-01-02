import os

import frappe
from frappe.modules.import_file import import_file_by_path

# (folder modul di dalam package eformulir, nama Workspace)
DOKUMEN_WORKSPACE = [
	("kinerja_pegawai", "Kinerja Pegawai"),
	("eformulir", "eFormulir"),
]


def pulihkan_workspace_standar():
	"""Impor ulang Workspace standar app bila record hilang atau file lebih baru."""
	base = frappe.get_app_path("eformulir")
	for modul, nama in DOKUMEN_WORKSPACE:
		berkas = frappe.scrub(nama)
		path = os.path.join(base, modul, "workspace", berkas, f"{berkas}.json")
		if os.path.exists(path):
			import_file_by_path(path, force=False, ignore_version=True)
