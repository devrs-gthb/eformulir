frappe.pages["monitoring-pelaporan"].on_page_load = function (wrapper) {
	const page = frappe.ui.make_app_page({
		parent: wrapper,
		title: __("Monitoring Pelaporan"),
		single_column: true,
	});
	const METHOD =
		"eformulir.kinerja_pegawai.page.monitoring_pelaporan.monitoring_pelaporan.";
	const esc = frappe.utils.escape_html;

	let data = null;

	const tanggal = page.add_field({
		fieldname: "tanggal",
		label: __("Tanggal Pelayanan"),
		fieldtype: "Date",
		default: frappe.datetime.get_today(),
		change: () => load(),
	});
	const cari = page.add_field({
		fieldname: "cari",
		label: __("Cari Pegawai"),
		fieldtype: "Data",
		change: () => render(),
	});

	page.set_primary_action(__("Muat ulang"), () => load(), "refresh");
	page.add_menu_item(__("Hari Sebelumnya"), () => geser_tanggal(-1));
	page.add_menu_item(__("Hari Berikutnya"), () => geser_tanggal(1));
	page.add_menu_item(__("Dasbor Kinerja Pegawai"), () =>
		frappe.set_route("desk", "kinerja-pegawai")
	);
	page.add_menu_item(__("Daftar Laporan Pekerjaan"), () =>
		frappe.set_route("List", "Laporan Pekerjaan")
	);

	const css = `
	<style>
	.kp-mon{padding:6px 4px 28px;color:var(--text-color)}
	.kp-mon .kp-metrics{display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:12px;margin-bottom:14px}
	.kp-mon .kp-metric{background:var(--card-bg);border:1px solid var(--border-color);border-radius:10px;padding:14px 16px}
	.kp-mon .kp-metric .v{font-size:26px;font-weight:700;line-height:1.2}
	.kp-mon .kp-metric .l{font-size:13px;color:var(--text-muted);margin-top:2px}
	.kp-mon .kp-metric.merah .v{color:var(--red-600)}
	.kp-mon .kp-metric.hijau .v{color:#17594a}
	.kp-mon .kp-card{background:var(--card-bg);border:1px solid var(--border-color);border-radius:10px;padding:16px;margin-bottom:14px}
	.kp-mon .kp-card h2{margin:0 0 12px;font-size:16px;font-weight:600}
	.kp-mon .kp-card h2 .kp-jumlah{font-weight:400;color:var(--text-muted);margin-left:4px}
	.kp-mon .kp-table-wrap{overflow-x:auto}
	.kp-mon table.kp-t{width:100%;border-collapse:collapse;font-size:13px}
	.kp-mon .kp-t th{padding:9px 10px;border-bottom:1px solid var(--border-color);text-align:left;color:var(--text-muted);font-weight:500;white-space:nowrap}
	.kp-mon .kp-t td{padding:9px 10px;border-bottom:1px solid var(--border-color);vertical-align:middle}
	.kp-mon .kp-t tr:last-child td{border-bottom:0}
	.kp-mon .kp-nama{font-weight:600}
	.kp-mon .kp-kecil{font-size:12px;color:var(--text-muted)}
	.kp-mon .kp-badge{display:inline-block;padding:2px 9px;border-radius:10px;font-size:12px;font-weight:600;white-space:nowrap}
	.kp-mon .kp-badge.belum{background:#fecaca;color:#991b1b}
	.kp-mon .kp-badge.sudah{background:#bbf7d0;color:#166534}
	.kp-mon .kp-link{font-weight:600;cursor:pointer;color:var(--primary)}
	.kp-mon .kp-link:hover{text-decoration:underline}
	.kp-mon .kp-kosong{padding:26px 8px;text-align:center;color:var(--text-muted);font-size:13px}
	</style>`;

	const $root = $(`<div class="kp-mon">${css}<div class="kp-content"></div></div>`).appendTo(
		page.main
	);
	const $content = $root.find(".kp-content");

	const metric = (label, value, tone) => `
		<div class="kp-metric ${tone || ""}">
			<div class="v">${value}</div>
			<div class="l">${label}</div>
		</div>`;

	const tautanDokumen = (name) =>
		`<span class="kp-link" data-doc="${esc(name)}">${esc(name)}</span>`;

	function dokumenPegawai(row) {
		const bagian = [];
		if (row.dokumen && row.dokumen.length) {
			bagian.push(row.dokumen.map(tautanDokumen).join(", "));
		}
		if (row.draft && row.draft.length) {
			bagian.push(
				`<span class="kp-kecil">Draft: ${row.draft.map(tautanDokumen).join(", ")}</span>`
			);
		}
		return bagian.length ? bagian.join("<br>") : "-";
	}

	function renderTabelPegawai(rows, jenis) {
		const judul = jenis === "sudah" ? __("Sudah Melapor") : __("Belum Melapor");
		const pesanKosong =
			jenis === "sudah"
				? __("Belum ada pegawai yang melapor pada tanggal ini.")
				: __("Semua pegawai sudah melapor pada tanggal ini.");
		if (!rows.length) {
			return `<div class="kp-kosong">${pesanKosong}</div>`;
		}
		const body = rows
			.map(
				(r, i) => `<tr>
					<td>${i + 1}</td>
					<td>
						<div class="kp-nama">${esc(r.employee_name || "")}</div>
						<div class="kp-kecil">${esc(r.employee || "")}</div>
					</td>
					<td>${esc(r.designation || "-")}</td>
					<td>${
					jenis === "sudah"
						? dokumenPegawai(r)
						: r.draft && r.draft.length
						? dokumenPegawai(r)
						: "-"
				}</td>
				</tr>`
			)
			.join("");
		const kolomTerakhir = jenis === "sudah" ? __("Dokumen") : __("Keterangan");
		return `<div class="kp-table-wrap">
			<table class="kp-t">
				<thead>
					<tr>
						<th>${__("No")}</th>
						<th>${__("Nama Pegawai")}</th>
						<th>${__("Designation")}</th>
						<th>${kolomTerakhir}</th>
					</tr>
				</thead>
				<tbody>${body}</tbody>
			</table>
		</div>`;
	}

	function rekapDesignation() {
		if (data.per_designation && data.per_designation.length) return data.per_designation;
		const peta = new Map();
		(data.pegawai || []).forEach((r) => {
			const key = r.designation || "-";
			if (!peta.has(key)) {
				peta.set(key, { designation: key, total: 0, sudah: 0, belum: 0, nama_belum: [] });
			}
			const d = peta.get(key);
			d.total += 1;
			if (r.status === "Sudah") {
				d.sudah += 1;
			} else {
				d.belum += 1;
				d.nama_belum.push(r.employee_name || r.employee || "");
			}
		});
		return Array.from(peta.values()).sort((a, b) =>
			a.designation.localeCompare(b.designation)
		);
	}

	function renderPerDesignation(items) {
		const rows = (items || [])
			.map(
				(d) => `<tr>
					<td class="kp-nama">${esc(d.designation || "")}</td>
					<td>${esc(String(d.total ?? 0))}</td>
					<td>${esc(String(d.sudah ?? 0))}</td>
					<td>${esc(String(d.belum ?? 0))}</td>
					<td>${
						(d.nama_belum || []).length
							? (d.nama_belum || []).map((n) => esc(n)).join(", ")
							: "-"
					}</td>
				</tr>`
			)
			.join("");
		return `<div class="kp-table-wrap">
			<table class="kp-t">
				<thead>
					<tr>
						<th>${__("Designation")}</th>
						<th>${__("Pegawai Aktif")}</th>
						<th>${__("Sudah Melapor")}</th>
						<th>${__("Belum Melapor")}</th>
						<th>${__("Nama Belum Melapor")}</th>
					</tr>
				</thead>
				<tbody>${rows}</tbody>
			</table>
		</div>`;
	}

	function renderDraft(drafts) {
		if (!drafts || !drafts.length) {
			return `<div class="kp-kosong">${__("Tidak ada dokumen yang belum di-submit pada tanggal ini.")}</div>`;
		}
		const body = drafts
			.map(
				(d) => `<tr>
					<td>${tautanDokumen(d.name)}</td>
					<td>${esc(d.dokter || "-")}</td>
					<td>${esc((d.petugas || []).join(", ") || "-")}</td>
					<td>${esc(d.status_pekerjaan || "-")}</td>
				</tr>`
			)
			.join("");
		return `<div class="kp-table-wrap">
			<table class="kp-t">
				<thead>
					<tr>
						<th>${__("Dokumen")}</th>
						<th>${__("Dokter")}</th>
						<th>${__("Petugas")}</th>
						<th>${__("Status Pekerjaan")}</th>
					</tr>
				</thead>
				<tbody>${body}</tbody>
			</table>
		</div>`;
	}

	function render() {
		if (!data) return;
		const r = data.ringkasan || {};
		const semua = data.pegawai || [];
		const kata = (cari.get_value() || "").trim().toLowerCase();
		const cocok = (row) => {
			if (!kata) return true;
			const isi = `${row.employee_name || ""} ${row.employee || ""} ${row.designation || ""}`.toLowerCase();
			return isi.includes(kata);
		};
		const sudah = semua.filter((row) => row.status === "Sudah" && cocok(row));
		const belum = semua.filter((row) => row.status !== "Sudah" && cocok(row));

		$content.html(`
			<div class="kp-metrics">
				${metric(__("Pegawai dipantau"), r.total_pegawai || 0)}
				${metric(__("Sudah melapor"), r.sudah_melapor || 0, "hijau")}
				${metric(__("Belum melapor"), r.belum_melapor || 0, r.belum_melapor ? "merah" : "")}
			</div>
			<div class="kp-card">
				<h2>${__("Rekap Semua Designation")}</h2>
				${renderPerDesignation(rekapDesignation())}
			</div>
			<div class="kp-card">
				<h2>${__("Pegawai Sudah Melapor")} <span class="kp-jumlah">(${sudah.length})</span></h2>
				${renderTabelPegawai(sudah, "sudah")}
			</div>
			<div class="kp-card">
				<h2>${__("Pegawai Belum Melapor")} <span class="kp-jumlah">(${belum.length})</span></h2>
				${renderTabelPegawai(belum, "belum")}
			</div>
			<div class="kp-card">
				<h2>${__("Dokumen belum di-submit")}</h2>
				${renderDraft(data.dokumen_draft || [])}
			</div>`);
	}

	const load = frappe.utils.debounce(function () {
		$content.html(`<div class="kp-kosong">${__("Memuat data...")}</div>`);
		frappe.call({
			method: METHOD + "get_monitoring",
			args: { tanggal: tanggal.get_value() },
			callback: (res) => {
				data = res.message || {
					ringkasan: {},
					per_designation: [],
					pegawai: [],
					dokumen_draft: [],
				};
				render();
			},
		});
	}, 200);

	function geser_tanggal(selisih) {
		const sekarang = frappe.datetime.str_to_obj(tanggal.get_value() || frappe.datetime.get_today());
		const baru = frappe.datetime.add_days(sekarang, selisih);
		tanggal.set_value(frappe.datetime.obj_to_str(baru));
		load();
	}

	$root.on("click", "[data-doc]", function () {
		frappe.set_route("Form", "Laporan Pekerjaan", $(this).data("doc"));
	});

	load();
};
