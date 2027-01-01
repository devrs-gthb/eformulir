(function () {
	// Page Desk: Laporan Hasil Kerja Rawat Jalan (eFormulir)
	// Dipasang di <app>/<module>/page/laporan_kerja_rajal/laporan_kerja_rajal.js

	var API = "eformulir.eformulir.page.laporan_kerja_rajal.laporan_kerja_rajal.";
	var esc = frappe.utils.escape_html;
	var OPSI_TINDAK_LANJUT = ["Kontrol", "Alih Rawat", "Konsul"];
	var OPSI_BUKTI_TINDAKAN = [
		"Ada Tindakan - Bukti Ada",
		"Ada Tindakan - Bukti Belum Ada",
		"Tidak Ada Tindakan",
	];

	var CSS = [
		"#lkr-hal{font-family:var(--font-stack,-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif);font-size:var(--text-base,14px);color:var(--text-color,#1f272e);line-height:1.5}",
		".lkr-tersembunyi{display:none !important}",
		"#lkr-hal .lkr-bar{display:flex;flex-wrap:wrap;gap:10px;align-items:flex-end;background:var(--card-bg,#fff);border:1px solid var(--border-color,#e2e6ea);border-radius:var(--radius,8px);padding:12px;margin-bottom:12px}",
		".lkr-field{display:flex;flex-direction:column;gap:6px;min-width:0}",
		".lkr-field>label{font-size:var(--text-sm,13px);font-weight:var(--font-weight-medium,500);color:var(--text-muted,#525252)}",
		"#lkr-hal input[type=text],#lkr-hal input[type=date],#lkr-hal input[type=datetime-local],#lkr-hal select{height:var(--input-height,28px);border:1px solid var(--border-color,#d1d8dd);border-radius:var(--radius,8px);padding:0 8px;font-size:var(--text-base,14px);color:var(--text-color,#1f272e);background:var(--control-bg,#fff);font-family:inherit;box-sizing:border-box;outline:none}",
		"#lkr-hal input:focus,#lkr-hal select:focus{border-color:var(--primary,#2490ef);box-shadow:0 0 0 2px rgba(36,144,239,.18)}",
		"#lkr-hal input:disabled,#lkr-hal select:disabled{background:var(--control-bg,#f4f5f6);color:var(--text-muted,#7c7c7c);cursor:not-allowed}",
		".lkr-field-dokter{flex:1 1 280px}",
		".lkr-field-dokter select{width:100%}",
		".lkr-field-petugas{flex:1 1 340px}",
		".lkr-btn{height:var(--btn-height,28px);padding:0 12px;border:1px solid var(--border-color,#d1d8dd);border-radius:var(--radius,8px);background:var(--card-bg,#fff);color:var(--text-color,#1f272e);font-size:var(--text-base,14px);font-family:inherit;cursor:pointer;white-space:nowrap}",
		".lkr-btn:hover{background:var(--control-bg,#f4f5f6)}",
		".lkr-btn:disabled{color:var(--text-muted,#a0a4a8);background:var(--control-bg,#f7f8f9);cursor:not-allowed}",
		".lkr-btn-utama{background:var(--primary,#2490ef);border-color:var(--primary,#2490ef);color:#fff;font-weight:var(--font-weight-medium,500)}",
		".lkr-btn-utama:hover{filter:brightness(.95)}",
		".lkr-btn-utama:disabled{background:#b9d9f7;border-color:#b9d9f7;color:#fff}",
		".lkr-btn-kecil{height:calc(var(--input-height,28px) - 4px);padding:0 10px;font-size:var(--text-sm,13px)}",
		".lkr-kepala{background:var(--card-bg,#fff);border:1px solid var(--border-color,#e2e6ea);border-radius:var(--radius,8px);padding:12px;margin-bottom:12px}",
		".lkr-kepala-baris{display:flex;flex-wrap:wrap;gap:12px;align-items:flex-end}",
		".lkr-meta{margin-top:10px;font-size:var(--text-sm,13px);color:var(--text-muted,#7c7c7c)}",
		".lkr-kotor{color:var(--orange-600,#b25e09);font-weight:var(--font-weight-medium,500)}",
		".lkr-chips{display:flex;flex-wrap:wrap;gap:6px;min-height:var(--input-height,28px);align-items:center;border:1px solid var(--border-color,#d1d8dd);border-radius:var(--radius,8px);padding:3px 6px;background:var(--card-bg,#fff)}",
		".lkr-chip-petugas{display:inline-flex;align-items:center;gap:4px;background:var(--control-bg,#eef0f2);border-radius:999px;padding:2px 10px;font-size:var(--text-sm,13px)}",
		".lkr-chip-pj{background:var(--green-100,#e7f6ec);color:var(--green-700,#1b7f4b);border-radius:999px;padding:0 6px;font-size:var(--text-xs,12px);font-weight:var(--font-weight-semibold,600)}",
		".lkr-chip-x{border:0;background:transparent;color:var(--text-muted,#7c7c7c);font-size:var(--text-base,14px);line-height:1;cursor:pointer;padding:0 2px}",
		".lkr-chip-x:hover{color:var(--red-600,#b42318)}",
		".lkr-petugas-panel{margin-top:10px;border:1px solid var(--border-color,#e2e6ea);border-radius:var(--radius,8px);padding:10px;background:var(--control-bg,#fafbfc)}",
		".lkr-petugas-panel input{width:100%;margin-bottom:8px}",
		".lkr-petugas-daftar{max-height:220px;overflow:auto;display:flex;flex-direction:column;gap:2px}",
		".lkr-opsi{display:flex;align-items:center;gap:8px;font-size:var(--text-base,14px);padding:5px 6px;border-radius:var(--radius,8px);cursor:pointer}",
		".lkr-opsi:hover{background:var(--control-bg,#eef0f2)}",
		".lkr-opsi small{display:block;color:var(--text-muted,#7c7c7c);font-size:var(--text-xs,12px)}",
		".lkr-opsi-kosong{color:var(--text-muted,#7c7c7c);font-size:var(--text-sm,13px);font-style:italic;padding:6px}",
		".lkr-ringkas{display:flex;flex-wrap:wrap;gap:8px;margin-bottom:10px}",
		".lkr-chip{border:1px solid var(--border-color,#e0e4e8);background:var(--control-bg,#eef0f2);border-radius:999px;padding:4px 12px;font-size:var(--text-sm,13px);color:var(--text-muted,#525252)}",
		".lkr-chip b{color:var(--text-color,#1f272e)}",
		".lkr-chip-jadi{background:var(--green-100,#e7f6ec);border-color:var(--green-300,#bfe6cd);color:var(--green-700,#1b7f4b)}",
		".lkr-chip-belum{background:var(--orange-100,#fff7e6);border-color:var(--orange-300,#f7d9ae);color:var(--orange-700,#b25e09)}",
		".lkr-chip-baik{background:var(--blue-100,#eaf3fe);border-color:var(--blue-300,#c7dffa);color:var(--blue-700,#1a6fbf)}",
		".lkr-chip-telat{background:var(--red-100,#fdecec);border-color:var(--red-300,#f5c2c0);color:var(--red-700,#b42318)}",
		".lkr-pilih-bar{display:flex;flex-wrap:wrap;align-items:center;gap:8px;margin-bottom:10px;padding:8px 12px;background:var(--blue-50,#f4f9ff);border:1px solid var(--blue-300,#c7dffa);border-radius:var(--radius,8px);font-size:var(--text-sm,13px);color:var(--blue-700,#1a6fbf)}",
		".lkr-pilih-bar select{height:calc(var(--input-height,28px) - 4px);font-size:var(--text-sm,13px)}",
		".lkr-tabel-kotak{background:var(--card-bg,#fff);border:1px solid var(--border-color,#e2e6ea);border-radius:var(--radius,8px);overflow:auto}",
		".lkr-tabel{width:100%;border-collapse:separate;border-spacing:0;font-size:var(--text-base,14px);min-width:1240px}",
		".lkr-tabel thead th{position:sticky;top:0;z-index:3;background:var(--control-bg,#f4f6f8);color:var(--text-muted,#525252);font-size:var(--text-sm,13px);font-weight:var(--font-weight-medium,500);text-align:left;padding:10px 12px;border-bottom:1px solid var(--border-color,#e2e6ea);white-space:nowrap}",
		".lkr-tabel tbody td{padding:10px 12px;font-size:var(--text-base,14px);border-bottom:1px solid var(--border-color,#eef0f2);vertical-align:middle}",
		".lkr-tabel tbody tr:hover td{background:var(--control-bg,#fafafa)}",
		".lkr-tabel tbody tr.lkr-baris-dipilih td{background:var(--blue-50,#f2f8ff)}",
		".lkr-tabel input[type=checkbox]{appearance:none;-webkit-appearance:none;width:var(--checkbox-size,14px);height:var(--checkbox-size,14px);border:1px solid var(--border-color,#b8c4ce);border-radius:4px;background:var(--card-bg,#fff);cursor:pointer;position:relative;margin:0;vertical-align:middle}",
		".lkr-tabel input[type=checkbox]:checked{background:var(--primary,#2490ef);border-color:var(--primary,#2490ef)}",
		".lkr-tabel input[type=checkbox]:checked::after{content:'';position:absolute;left:4px;top:1px;width:4px;height:7px;border:solid #fff;border-width:0 2px 2px 0;transform:rotate(45deg)}",
		".lkr-tabel select{height:var(--input-height,28px);font-size:var(--text-sm,13px);width:100%;max-width:200px}",
		".lkr-rm{font-variant-numeric:tabular-nums;font-weight:var(--font-weight-semibold,600);white-space:nowrap}",
		".lkr-nama{font-weight:var(--font-weight-semibold,600)}",
		".lkr-sla{padding:3px 10px;border-radius:999px;font-size:var(--text-xs,12px);font-weight:var(--font-weight-semibold,600);white-space:nowrap}",
		".lkr-sla-tepat{background:var(--green-100,#e7f6ec);border:1px solid var(--green-300,#bfe6cd);color:var(--green-700,#1b7f4b)}",
		".lkr-sla-telat{background:var(--red-100,#fdecec);border:1px solid var(--red-300,#f5c2c0);color:var(--red-700,#b42318)}",
		".lkr-sla-kosong{color:var(--text-muted,#a0a4a8)}",
		".lkr-kecil{font-size:var(--text-xs,12px);color:var(--text-muted,#7c7c7c);margin-top:2px}",
		".lkr-kosong{padding:32px;text-align:center;color:var(--text-muted,#7c7c7c);font-size:var(--text-base,14px);background:var(--card-bg,#fff);border:1px solid var(--border-color,#e2e6ea);border-radius:var(--radius,8px)}",
		".lkr-redup{color:var(--text-muted,#a0a4a8);font-size:var(--text-sm,13px);font-style:italic}",
		".lkr-page-main{padding:var(--padding-lg,16px) var(--padding-md,12px) var(--padding-xl,28px);min-width:0}",
		"@media (max-width:700px){",
		".lkr-page-main{padding:10px 10px 24px}",
		".lkr-field,.lkr-field-dokter,.lkr-field-petugas{width:100%;flex:1 1 100%}",
		"#lkr-hal .lkr-bar .lkr-btn{flex:1 1 0}",
		".lkr-tabel-kotak{background:transparent;border:0;overflow:visible}",
		".lkr-tabel{display:block;min-width:0}",
		".lkr-tabel thead{display:none}",
		".lkr-tabel tbody{display:block}",
		".lkr-tabel tbody tr{display:block;margin:0 0 12px;padding:10px 12px;background:var(--card-bg,#fff);border:1px solid var(--border-color,#d1d8dd);border-radius:var(--radius,8px)}",
		".lkr-tabel tbody td{display:flex;gap:10px;align-items:center;padding:4px 0;border:0;white-space:normal;font-size:var(--text-base,14px)}",
		".lkr-tabel tbody td::before{content:attr(data-label);flex:0 0 108px;color:var(--text-muted,#7c7c7c);font-size:var(--text-xs,12px);font-weight:var(--font-weight-medium,500);text-transform:uppercase;letter-spacing:.02em}",
		".lkr-tabel tbody td:not([data-label])::before{content:none;display:none}",
		".lkr-tabel select{max-width:none}",
		"}",
	].join("\n");

	var MARKUP = `
<div id="lkr-hal">
  <div class="lkr-bar">
    <div class="lkr-field">
      <label for="lkr-tanggal">Tanggal Pelayanan</label>
      <input type="date" id="lkr-tanggal">
    </div>
    <div class="lkr-field lkr-field-dokter">
      <label for="lkr-dokter">Dokter</label>
      <select id="lkr-dokter"></select>
    </div>
    <button type="button" id="lkr-buka" class="lkr-btn">Buka form</button>
    <button type="button" id="lkr-impor" class="lkr-btn" disabled>Impor Excel</button>
    <button type="button" id="lkr-simpan" class="lkr-btn lkr-btn-utama" disabled>Simpan</button>
  </div>

  <div id="lkr-form" class="lkr-kepala lkr-tersembunyi">
    <div class="lkr-kepala-baris">
      <div class="lkr-field">
        <label for="lkr-pj">Penanggung Jawab</label>
        <select id="lkr-pj"></select>
      </div>
      <div class="lkr-field">
        <label for="lkr-selesai">Waktu Dokter Selesai Praktik</label>
        <input type="datetime-local" id="lkr-selesai">
      </div>
      <div class="lkr-field lkr-field-petugas">
        <label>Petugas</label>
        <div class="lkr-chips" id="lkr-petugas-chips"></div>
        <button type="button" class="lkr-btn lkr-btn-kecil" id="lkr-petugas-tambah">Tambah petugas</button>
      </div>
    </div>
    <div class="lkr-petugas-panel lkr-tersembunyi" id="lkr-petugas-panel">
      <input type="text" id="lkr-petugas-cari" placeholder="Cari nama petugas..." autocomplete="off">
      <div class="lkr-petugas-daftar" id="lkr-petugas-daftar"></div>
    </div>
    <div class="lkr-meta" id="lkr-meta"></div>
  </div>

  <div class="lkr-ringkas" id="lkr-ringkas"></div>

  <div class="lkr-pilih-bar lkr-tersembunyi" id="lkr-pilih-bar">
    <span><strong id="lkr-pilih-jumlah">0</strong> pasien dipilih</span>
    <button type="button" class="lkr-btn lkr-btn-kecil" id="lkr-tandai-erm">Tandai ERM Perawat</button>
    <button type="button" class="lkr-btn lkr-btn-kecil" id="lkr-tandai-billing">Tandai Billing</button>
    <select id="lkr-massal-tindak"></select>
    <select id="lkr-massal-bukti"></select>
    <button type="button" class="lkr-btn lkr-btn-kecil" id="lkr-pilih-bersih">Bersihkan pilihan</button>
  </div>

  <div class="lkr-kosong" id="lkr-kosong">Pilih tanggal dan dokter, lalu tekan &ldquo;Buka form&rdquo;.</div>

  <div class="lkr-tabel-kotak lkr-tersembunyi" id="lkr-tabel-kotak">
    <table class="lkr-tabel">
      <thead>
        <tr>
          <th><input type="checkbox" id="lkr-pilih-semua" title="Pilih semua"></th>
          <th>No</th>
          <th>Tanggal</th>
          <th>No Antrian</th>
          <th>No RM</th>
          <th>Nama Pasien</th>
          <th>ERM Perawat</th>
          <th>Diagnosa Ada</th>
          <th>Tindak Lanjut</th>
          <th>Bukti Tindakan</th>
          <th>Billing</th>
          <th>Status ERM Dokter</th>
          <th>Status</th>
          <th>SLA</th>
          <th>Diisi Oleh</th>
        </tr>
      </thead>
      <tbody id="lkr-tbody"></tbody>
    </table>
  </div>
</div>`;

	frappe.pages["laporan-kerja-rajal"].on_page_load = function (wrapper) {
		var page = frappe.ui.make_app_page({
			parent: wrapper,
			title: __("Laporan Hasil Kerja Rawat Jalan"),
			single_column: true,
		});
		page.main.addClass("lkr-page-main");
		if (!document.getElementById("lkr-gaya")) {
			var gaya = document.createElement("style");
			gaya.id = "lkr-gaya";
			gaya.textContent = CSS;
			document.head.appendChild(gaya);
		}
		page.main.html(MARKUP);
		wrapper.lkr = buatHalaman();
	};

	frappe.pages["laporan-kerja-rajal"].on_page_show = function (wrapper) {
		if (wrapper.lkr) {
			wrapper.lkr.segarkan();
		}
	};

	function buatHalaman() {
		var $ = jQuery;
		if (!$("#lkr-hal").length) {
			return null;
		}

		var keadaan = {
			pilihan: null,
			tampil: false,
			kotor: false,
			dipilih: {},
			menyimpan: false,
			timer: null,
		};
		var lihat = {};
		kosongkanLihat();

		// ------------------------------------------------------------------ util
		function kosongkanLihat() {
			lihat = {
				nama: "",
				modified: "",
				tanggal: "",
				dokter: "",
				nama_dokter: "",
				waktu_selesai_praktik: "",
				batas_sla: "",
				penanggung_jawab: "",
				nama_penanggung_jawab: "",
				petugas: [],
				pasien: [],
				status: "",
				waktu_import: "",
				boleh_ubah: 0,
				boleh_ubah_petugas: 0,
			};
		}

		function waktuKeInput(nilai) {
			if (!nilai) return "";
			var t = String(nilai).replace(" ", "T");
			return t.length >= 16 ? t.slice(0, 16) : t;
		}

		function inputKeWaktu(nilai) {
			if (!nilai) return "";
			var t = String(nilai).replace("T", " ");
			return t.length === 16 ? t + ":00" : t;
		}

		function bolehUbah() {
			if (!keadaan.tampil) return false;
			if (!lihat.nama) return true;
			return !!lihat.boleh_ubah;
		}

		function bolehUbahPetugas() {
			if (!keadaan.tampil) return false;
			if (!lihat.nama) return true;
			return !!lihat.boleh_ubah_petugas;
		}

		function namaPegawai(employee) {
			var daftar = (keadaan.pilihan && keadaan.pilihan.pegawai) || [];
			var ketemu = daftar.find(function (p) {
				return p.value === employee;
			});
			if (ketemu) return ketemu.nama;
			return (lihat.petugas || []).filter(function (p) {
				return p.employee === employee;
			}).map(function (p) {
				return p.nama;
			})[0] || employee;
		}

		function tandaiKotor() {
			if (!keadaan.kotor) {
				keadaan.kotor = true;
				renderKepala();
			}
		}

		// --------------------------------------------------------------- pemuatan
		function muatPilihan() {
			frappe.call({
				method: API + "ambil_pilihan",
				callback: function (r) {
					keadaan.pilihan = r.message || { dokter: [], pegawai: [] };
					var $dokter = $("#lkr-dokter").empty();
					$dokter.append('<option value="">Pilih dokter...</option>');
					(keadaan.pilihan.dokter || []).forEach(function (d) {
						$dokter.append('<option value="' + esc(d.value) + '">' + esc(d.nama) + "</option>");
					});
					var $pj = $("#lkr-pj").empty();
					$pj.append('<option value="">Pilih penanggung jawab...</option>');
					(keadaan.pilihan.pegawai || []).forEach(function (p) {
						$pj.append('<option value="' + esc(p.value) + '">' + esc(p.nama) + "</option>");
					});
					if (!$("#lkr-tanggal").val()) {
						$("#lkr-tanggal").val(frappe.datetime.get_today());
					}
					renderSemua();
				},
			});
		}

		function bukaForm() {
			var tanggal = $("#lkr-tanggal").val();
			var dokter = $("#lkr-dokter").val();
			if (!tanggal || !dokter) {
				frappe.msgprint(__("Pilih tanggal pelayanan dan dokter terlebih dahulu."));
				return;
			}
			if (keadaan.kotor && !window.confirm(__("Ada perubahan yang belum disimpan. Lanjutkan membuka form lain?"))) {
				return;
			}
			frappe.call({
				method: API + "buka_form",
				args: { tanggal_pelayanan: tanggal, dokter: dokter },
				freeze: true,
				freeze_message: __("Membuka form..."),
				callback: function (r) {
					var d = r.message || {};
					if (d.ada) {
						terapkanForm(d.form);
					} else {
						siapkanFormBaru(tanggal, dokter);
					}
				},
			});
		}

		function siapkanFormBaru(tanggal, dokter) {
			var info = ((keadaan.pilihan && keadaan.pilihan.dokter) || []).find(function (d) {
				return d.value === dokter;
			});
			var pegawaiSaya = (keadaan.pilihan && keadaan.pilihan.pegawai_saya) || "";
			kosongkanLihat();
			lihat.tanggal = tanggal;
			lihat.dokter = dokter;
			lihat.nama_dokter = info ? info.nama : dokter;
			lihat.status = "Terbuka";
			lihat.boleh_ubah = 1;
			lihat.boleh_ubah_petugas = 1;
			lihat.penanggung_jawab = pegawaiSaya;
			if (pegawaiSaya) {
				lihat.petugas = [{ employee: pegawaiSaya, nama: namaPegawai(pegawaiSaya) }];
			}
			keadaan.tampil = true;
			keadaan.kotor = false;
			keadaan.dipilih = {};
			renderSemua();
			frappe.show_alert({
				message: __("Form baru: isi Penanggung Jawab, petugas, dan waktu selesai praktik lalu tekan Simpan."),
				indicator: "blue",
			});
		}

		function terapkanForm(form) {
			kosongkanLihat();
			lihat.nama = form.name || "";
			lihat.modified = form.modified || "";
			lihat.tanggal = form.tanggal_pelayanan || "";
			lihat.dokter = form.dokter || "";
			lihat.nama_dokter = form.nama_dokter || "";
			lihat.waktu_selesai_praktik = form.waktu_selesai_praktik || "";
			lihat.batas_sla = form.batas_sla || "";
			lihat.penanggung_jawab = form.penanggung_jawab || "";
			lihat.nama_penanggung_jawab = form.nama_penanggung_jawab || "";
			lihat.petugas = form.petugas || [];
			lihat.pasien = form.pasien || [];
			lihat.status = form.status || "";
			lihat.waktu_import = form.waktu_import || "";
			lihat.boleh_ubah = form.boleh_ubah || 0;
			lihat.boleh_ubah_petugas = form.boleh_ubah_petugas || 0;
			keadaan.tampil = true;
			keadaan.kotor = false;
			keadaan.dipilih = {};
			$("#lkr-tanggal").val(lihat.tanggal);
			$("#lkr-dokter").val(lihat.dokter);
			renderSemua();
		}

		// --------------------------------------------------------------- tampilan
		function renderSemua() {
			renderKepala();
			renderTabel();
			renderRingkas(ringkasDari(lihat.pasien));
			renderPilihBar();
		}

		function renderKepala() {
			$("#lkr-form").toggleClass("lkr-tersembunyi", !keadaan.tampil);
			$("#lkr-simpan").prop("disabled", !keadaan.tampil || !bolehUbah());
			$("#lkr-impor").prop("disabled", !lihat.nama || !!lihat.waktu_import || !bolehUbah());
			$("#lkr-impor").attr(
				"title",
				lihat.waktu_import
					? __("Sudah diimpor {0}. Impor terkunci.", [frappe.datetime.str_to_user(lihat.waktu_import)])
					: __("Impor daftar pasien dari Excel (satu kali per form)")
			);
			$("#lkr-selesai").val(waktuKeInput(lihat.waktu_selesai_praktik)).prop("disabled", !bolehUbah());
			$("#lkr-pj").val(lihat.penanggung_jawab || "").prop("disabled", !bolehUbahPetugas());
			$("#lkr-petugas-tambah").toggleClass("lkr-tersembunyi", !bolehUbahPetugas());
			renderPetugasChips();

			var meta = [];
			if (lihat.nama_dokter) meta.push(__("Dokter: {0}", [esc(lihat.nama_dokter)]));
			if (lihat.nama) meta.push(__("Form: {0}", [esc(lihat.nama)]));
			if (lihat.status) meta.push(__("Status form: {0}", [esc(lihat.status)]));
			if (lihat.waktu_import) meta.push(__("Diimpor: {0}", [frappe.datetime.str_to_user(lihat.waktu_import)]));
			if (lihat.batas_sla) {
				meta.push(__("Batas SLA: {0} (waktu selesai praktik + 2 jam)", [frappe.datetime.str_to_user(lihat.batas_sla)]));
			}
			if (keadaan.kotor) meta.push('<span class="lkr-kotor">' + __("Ada perubahan belum disimpan") + "</span>");
			$("#lkr-meta").html(meta.join(" &middot; "));
		}

		function renderPetugasChips() {
			var boleh = bolehUbahPetugas();
			var html = (lihat.petugas || [])
				.map(function (p) {
					var nama = p.nama || namaPegawai(p.employee);
					var tanda = p.employee === lihat.penanggung_jawab ? ' <span class="lkr-chip-pj">PJ</span>' : "";
					var x = boleh
						? '<button type="button" class="lkr-chip-x" data-hapus-petugas="' + esc(p.employee) + '">&times;</button>'
						: "";
					return '<span class="lkr-chip-petugas">' + esc(nama) + tanda + x + "</span>";
				})
				.join("");
			$("#lkr-petugas-chips").html(html || '<span class="lkr-redup">' + __("Belum ada petugas") + "</span>");
			renderPetugasPanel();
		}

		function renderPetugasPanel() {
			if (!keadaan.pilihan) return;
			var cari = ($("#lkr-petugas-cari").val() || "").toLowerCase();
			var terpilih = {};
			(lihat.petugas || []).forEach(function (p) {
				terpilih[p.employee] = 1;
			});
			var daftar = (keadaan.pilihan.pegawai || [])
				.filter(function (p) {
					if (terpilih[p.value]) return false;
					if (!cari) return true;
					return (
						(p.nama || "").toLowerCase().indexOf(cari) >= 0 ||
						(p.jabatan || "").toLowerCase().indexOf(cari) >= 0
					);
				})
				.slice(0, 60);
			var html = daftar
				.map(function (p) {
					return (
						'<label class="lkr-opsi"><input type="checkbox" data-petugas="' +
						esc(p.value) +
						'"><span>' +
						esc(p.nama) +
						"<small>" +
						esc(p.jabatan || "") +
						"</small></span></label>"
					);
				})
				.join("");
			$("#lkr-petugas-daftar").html(html || '<div class="lkr-opsi-kosong">' + __("Tidak ada pegawai yang cocok.") + "</div>");
		}

		function pilihanHtml(kolom, opsi, terpilih) {
			var html = '<option value=""></option>';
			opsi.forEach(function (o) {
				html +=
					'<option value="' +
					esc(o) +
					'"' +
					(o === terpilih ? " selected" : "") +
					">" +
					esc(o) +
					"</option>";
			});
			return '<select data-kolom="' + kolom + '">' + html + "</select>";
		}

		function lencanaSla(nilai) {
			if (!nilai) return '<span class="lkr-sla-kosong">-</span>';
			var kls = nilai === "Tepat Waktu" ? "lkr-sla-tepat" : "lkr-sla-telat";
			return '<span class="lkr-sla ' + kls + '">' + esc(nilai) + "</span>";
		}

		function renderTabel() {
			var $tbody = $("#lkr-tbody").empty();
			$("#lkr-kosong").toggleClass("lkr-tersembunyi", keadaan.tampil && lihat.pasien.length > 0);
			$("#lkr-tabel-kotak").toggleClass("lkr-tersembunyi", !lihat.pasien.length);
			if (!keadaan.tampil) {
				$("#lkr-kosong").text(__("Pilih tanggal dan dokter, lalu tekan \"Buka form\"."));
				return;
			}
			if (!lihat.pasien.length) {
				$("#lkr-kosong").text(__("Belum ada pasien pada form ini. Gunakan tombol Impor Excel."));
				return;
			}
			var boleh = bolehUbah();
			var html = lihat.pasien
				.map(function (b, i) {
					var pilih = keadaan.dipilih[b.name] ? " checked" : "";
					var mati = boleh ? "" : " disabled";
					var dipilihKelas = keadaan.dipilih[b.name] ? " lkr-baris-dipilih" : "";
					var diisi = esc(b.diisi_oleh_nama || "");
					if (b.waktu_selesai) {
						diisi += '<div class="lkr-kecil">' + esc(frappe.datetime.str_to_user(b.waktu_selesai)) + "</div>";
					}
					return (
						'<tr data-i="' + i + '" class="' + dipilihKelas.trim() + '">' +
						'<td class="lkr-sel"><input type="checkbox" data-pilih="1"' + pilih + mati + "></td>" +
						'<td data-label="No">' + (i + 1) + "</td>" +
						'<td data-label="Tanggal">' + esc(frappe.datetime.str_to_user(b.tanggal)) + "</td>" +
						'<td data-label="No Antrian">' + esc(b.no_antrian) + "</td>" +
						'<td data-label="No RM" class="lkr-rm">' + esc(b.no_rm) + "</td>" +
						'<td data-label="Nama Pasien" class="lkr-nama">' + esc(b.nama_pasien) + "</td>" +
						'<td data-label="ERM Perawat"><input type="checkbox" data-kolom="erm_perawat"' + (b.erm_perawat ? " checked" : "") + mati + "></td>" +
						'<td data-label="Diagnosa Ada"><input type="checkbox" data-kolom="diagnosa_ada"' + (b.diagnosa_ada ? " checked" : "") + mati + "></td>" +
						'<td data-label="Tindak Lanjut">' + (boleh ? pilihanHtml("tindak_lanjut", OPSI_TINDAK_LANJUT, b.tindak_lanjut) : esc(b.tindak_lanjut || "-")) + "</td>" +
						'<td data-label="Bukti Tindakan">' + (boleh ? pilihanHtml("bukti_tindakan", OPSI_BUKTI_TINDAKAN, b.bukti_tindakan) : esc(b.bukti_tindakan || "-")) + "</td>" +
						'<td data-label="Billing"><input type="checkbox" data-kolom="billing"' + (b.billing ? " checked" : "") + mati + "></td>" +
						'<td data-label="Status ERM Dokter" data-isi="erm">' + esc(b.status_erm_dokter) + "</td>" +
						'<td data-label="Status" data-isi="status">' + esc(b.status) + "</td>" +
						'<td data-label="SLA" data-isi="sla">' + lencanaSla(b.status_sla) + "</td>" +
						'<td data-label="Diisi Oleh">' + diisi + "</td>" +
						"</tr>"
					);
				})
				.join("");
			$tbody.html(html);
			perbaruiSelStatus();
		}

		function ringkasDari(daftar) {
			var total = daftar.length;
			var selesai = daftar.filter(function (b) {
				return b.status === "Selesai";
			}).length;
			return {
				total: total,
				selesai: selesai,
				belum: total - selesai,
				tepat_waktu: daftar.filter(function (b) {
					return b.status_sla === "Tepat Waktu";
				}).length,
				terlambat: daftar.filter(function (b) {
					return b.status_sla === "Terlambat";
				}).length,
			};
		}

		function renderRingkas(ringkas) {
			ringkas = ringkas || {};
			$("#lkr-ringkas").html(
				'<span class="lkr-chip">' + __("Total") + " <b>" + (ringkas.total || 0) + "</b></span>" +
				'<span class="lkr-chip lkr-chip-jadi">' + __("Selesai") + " <b>" + (ringkas.selesai || 0) + "</b></span>" +
				'<span class="lkr-chip lkr-chip-belum">' + __("Belum Selesai") + " <b>" + (ringkas.belum || 0) + "</b></span>" +
				'<span class="lkr-chip lkr-chip-baik">' + __("Tepat Waktu") + " <b>" + (ringkas.tepat_waktu || 0) + "</b></span>" +
				'<span class="lkr-chip lkr-chip-telat">' + __("Terlambat") + " <b>" + (ringkas.terlambat || 0) + "</b></span>"
			);
		}

		function renderPilihBar() {
			var jumlah = Object.keys(keadaan.dipilih).length;
			$("#lkr-pilih-bar").toggleClass("lkr-tersembunyi", !jumlah);
			$("#lkr-pilih-jumlah").text(jumlah);
		}

		function perbaruiSelStatus() {
			lihat.pasien.forEach(function (b, i) {
				var $tr = $('#lkr-tbody tr[data-i="' + i + '"]');
				$tr.find('[data-isi="erm"]').text(b.status_erm_dokter || "");
				$tr.find('[data-isi="status"]').text(b.status || "");
				$tr.find('[data-isi="sla"]').html(lencanaSla(b.status_sla));
			});
		}

		// --------------------------------------------------- status dihitung server
		function jadwalkanHitungStatus() {
			if (!lihat.pasien.length) {
				renderRingkas(ringkasDari(lihat.pasien));
				return;
			}
			if (keadaan.timer) clearTimeout(keadaan.timer);
			keadaan.timer = setTimeout(hitungStatus, 250);
		}

		function hitungStatus() {
			var kirim = lihat.pasien.map(function (b) {
				return {
					erm_perawat: b.erm_perawat ? 1 : 0,
					diagnosa_ada: b.diagnosa_ada ? 1 : 0,
					billing: b.billing ? 1 : 0,
					tindak_lanjut: b.tindak_lanjut || "",
					bukti_tindakan: b.bukti_tindakan || "",
				};
			});
			frappe.call({
				method: API + "hitung_status",
				args: {
					pasien: JSON.stringify(kirim),
					waktu_selesai_praktik: inputKeWaktu($("#lkr-selesai").val()),
				},
				callback: function (r) {
					var d = r.message || {};
					(d.baris || []).forEach(function (h, i) {
						if (!lihat.pasien[i]) return;
						lihat.pasien[i].status = h.status;
						lihat.pasien[i].status_erm_dokter = h.status_erm_dokter;
						lihat.pasien[i].status_sla = h.status_sla;
					});
					perbaruiSelStatus();
					renderRingkas(d.ringkasan || ringkasDari(lihat.pasien));
				},
			});
		}

		// ----------------------------------------------------------------- simpan
		function simpan() {
			if (keadaan.menyimpan) return;
			var pj = $("#lkr-pj").val() || "";
			if (!pj) {
				frappe.msgprint(__("Penanggung Jawab wajib dipilih."));
				return;
			}
			keadaan.menyimpan = true;
			var perubahan = {
				waktu_selesai_praktik: inputKeWaktu($("#lkr-selesai").val()),
				penanggung_jawab: pj,
				petugas: (lihat.petugas || []).map(function (p) {
					return p.employee;
				}),
				pasien: (lihat.pasien || []).map(function (b) {
					return {
						name: b.name,
						erm_perawat: b.erm_perawat ? 1 : 0,
						diagnosa_ada: b.diagnosa_ada ? 1 : 0,
						billing: b.billing ? 1 : 0,
						tindak_lanjut: b.tindak_lanjut || "",
						bukti_tindakan: b.bukti_tindakan || "",
					};
				}),
			};
			var args = lihat.nama
				? { name: lihat.nama, modified: lihat.modified, perubahan: JSON.stringify(perubahan) }
				: {
						tanggal_pelayanan: lihat.tanggal,
						dokter: lihat.dokter,
						penanggung_jawab: pj,
						petugas: JSON.stringify(perubahan.petugas),
						waktu_selesai_praktik: perubahan.waktu_selesai_praktik,
				  };
			frappe.call({
				method: lihat.nama ? API + "simpan_form" : API + "buat_form",
				args: args,
				freeze: true,
				freeze_message: __("Menyimpan..."),
				always: function () {
					keadaan.menyimpan = false;
				},
				callback: function (r) {
					if (!r.message) return;
					terapkanForm(r.message);
					frappe.show_alert({ message: __("Tersimpan"), indicator: "green" });
				},
			});
		}

		// ------------------------------------------------------------ impor excel
		function imporExcel() {
			if (!lihat.nama) {
				frappe.msgprint(__("Simpan form terlebih dahulu sebelum mengimpor Excel."));
				return;
			}
			if (lihat.waktu_import) {
				frappe.msgprint(
					__("Form ini sudah diimpor pada {0}. Impor Excel hanya boleh satu kali per form.", [
						frappe.datetime.str_to_user(lihat.waktu_import),
					])
				);
				return;
			}
			new frappe.ui.FileUploader({
				dialog_title: __("Impor Excel Daftar Pasien"),
				doctype: "Laporan Hasil Kerja Rawat Jalan",
				docname: lihat.nama,
				allow_multiple: false,
				restrictions: { allowed_file_types: [".xlsx"] },
				on_success: function (berkas) {
					kirimImpor(berkas.file_url);
				},
			});
		}

		function kirimImpor(file_url) {
			frappe.call({
				method: API + "impor_excel",
				args: { name: lihat.nama, file_url: file_url },
				freeze: true,
				freeze_message: __("Mengimpor Excel..."),
				callback: function (r) {
					var d = r.message || {};
					if (d.form) {
						terapkanForm(d.form);
					}
					var rinci = d.rincian || {};
					var pesan =
						__("Baris masuk: <b>{0}</b><br>Baris dilewati: <b>{1}</b>", [d.masuk || 0, d.dilewati || 0]) +
						"<br><br>" +
						__("Rincian baris dilewati") +
						":<br>" +
						__("baris ringkasan tanpa No RM: {0}", [rinci.ringkasan_tanpa_rm || 0]) +
						"<br>" +
						__("tanggal tidak sama dengan form: {0}", [rinci.beda_tanggal || 0]) +
						"<br>" +
						__("dokter tidak sama dengan form: {0}", [rinci.beda_dokter || 0]) +
						"<br>" +
						__("kunjungan ganda: {0}", [rinci.ganda || 0]) +
						"<br>" +
						__("Waktu Daftar tidak terbaca: {0}", [rinci.tanpa_waktu_daftar || 0]);
					if (d.berkas_dihapus) {
						pesan +=
							"<br><br>" +
							__("Berkas Excel dihapus otomatis karena semua baris pasien masuk.");
					} else if (!d.masuk) {
						pesan +=
							"<br><br>" +
							__("Tidak ada baris yang cocok, impor belum dikunci. Periksa kembali berkas Excel Anda.");
					} else {
						pesan +=
							"<br><br>" +
							__("Ada baris pasien yang dilewati, berkas Excel tetap tersimpan di form ini.");
					}
					frappe.msgprint({
						title: __("Hasil impor Excel"),
						message: pesan,
						indicator: d.masuk ? "green" : "orange",
					});
				},
			});
		}

		// ------------------------------------------------------------------ events
		function tambahPetugas(employee) {
			if (!employee) return;
			var ada = (lihat.petugas || []).some(function (p) {
				return p.employee === employee;
			});
			if (ada) return;
			lihat.petugas.push({ employee: employee, nama: namaPegawai(employee) });
			tandaiKotor();
		}

		function untukDipilih(cb) {
			(lihat.pasien || []).forEach(function (b) {
				if (keadaan.dipilih[b.name]) cb(b);
			});
		}

		function ikat() {
			$("#lkr-massal-tindak").html(
				'<option value="">Tindak lanjut...</option>' +
					OPSI_TINDAK_LANJUT.map(function (o) {
						return '<option value="' + esc(o) + '">' + esc(o) + "</option>";
					}).join("")
			);
			$("#lkr-massal-bukti").html(
				'<option value="">Bukti tindakan...</option>' +
					OPSI_BUKTI_TINDAKAN.map(function (o) {
						return '<option value="' + esc(o) + '">' + esc(o) + "</option>";
					}).join("")
			);

			$("#lkr-buka").on("click", bukaForm);
			$("#lkr-simpan").on("click", simpan);
			$("#lkr-impor").on("click", imporExcel);

			$("#lkr-selesai").on("change", function () {
				lihat.waktu_selesai_praktik = inputKeWaktu(this.value);
				tandaiKotor();
				jadwalkanHitungStatus();
			});

			$("#lkr-pj").on("change", function () {
				lihat.penanggung_jawab = this.value;
				if (this.value) {
					tambahPetugas(this.value);
				}
				tandaiKotor();
				renderKepala();
			});

			$("#lkr-petugas-tambah").on("click", function () {
				$("#lkr-petugas-panel").toggleClass("lkr-tersembunyi");
				renderPetugasPanel();
			});
			$("#lkr-petugas-cari").on("input", renderPetugasPanel);
			$("#lkr-petugas-daftar").on("change", "input[data-petugas]", function () {
				if (this.checked) {
					tambahPetugas(this.getAttribute("data-petugas"));
				}
				renderKepala();
			});
			$("#lkr-petugas-chips").on("click", "[data-hapus-petugas]", function () {
				var emp = this.getAttribute("data-hapus-petugas");
				if (emp === lihat.penanggung_jawab) {
					frappe.show_alert({
						message: __("Penanggung Jawab tidak bisa dilepas dari daftar petugas."),
						indicator: "orange",
					});
					return;
				}
				lihat.petugas = (lihat.petugas || []).filter(function (p) {
					return p.employee !== emp;
				});
				tandaiKotor();
				renderKepala();
			});

			$("#lkr-tbody").on("change", "input[data-kolom]", function () {
				var i = parseInt($(this).closest("tr").data("i"), 10);
				var kolom = $(this).data("kolom");
				lihat.pasien[i][kolom] = this.checked ? 1 : 0;
				tandaiKotor();
				jadwalkanHitungStatus();
			});
			$("#lkr-tbody").on("change", "select[data-kolom]", function () {
				var i = parseInt($(this).closest("tr").data("i"), 10);
				lihat.pasien[i][$(this).data("kolom")] = this.value;
				tandaiKotor();
				jadwalkanHitungStatus();
			});
			$("#lkr-tbody").on("change", "input[data-pilih]", function () {
				var $tr = $(this).closest("tr");
				var i = parseInt($tr.data("i"), 10);
				var b = lihat.pasien[i];
				if (this.checked) keadaan.dipilih[b.name] = 1;
				else delete keadaan.dipilih[b.name];
				$tr.toggleClass("lkr-baris-dipilih", this.checked);
				renderPilihBar();
			});

			$("#lkr-pilih-semua").on("change", function () {
				var semua = this.checked;
				keadaan.dipilih = {};
				if (semua) {
					(lihat.pasien || []).forEach(function (b) {
						keadaan.dipilih[b.name] = 1;
					});
				}
				renderTabel();
				renderPilihBar();
			});
			$("#lkr-pilih-bersih").on("click", function () {
				keadaan.dipilih = {};
				$("#lkr-pilih-semua").prop("checked", false);
				renderTabel();
				renderPilihBar();
			});
			$("#lkr-tandai-erm").on("click", function () {
				untukDipilih(function (b) {
					b.erm_perawat = 1;
				});
				tandaiKotor();
				renderTabel();
				jadwalkanHitungStatus();
			});
			$("#lkr-tandai-billing").on("click", function () {
				untukDipilih(function (b) {
					b.billing = 1;
				});
				tandaiKotor();
				renderTabel();
				jadwalkanHitungStatus();
			});
			$("#lkr-massal-tindak").on("change", function () {
				var nilai = this.value;
				if (!nilai) return;
				untukDipilih(function (b) {
					b.tindak_lanjut = nilai;
				});
				this.value = "";
				tandaiKotor();
				renderTabel();
				jadwalkanHitungStatus();
			});
			$("#lkr-massal-bukti").on("change", function () {
				var nilai = this.value;
				if (!nilai) return;
				untukDipilih(function (b) {
					b.bukti_tindakan = nilai;
				});
				this.value = "";
				tandaiKotor();
				renderTabel();
				jadwalkanHitungStatus();
			});

			$(window)
				.off("beforeunload.lkr")
				.on("beforeunload.lkr", function () {
					if (keadaan.kotor) {
						return __("Ada perubahan yang belum disimpan pada Laporan Hasil Kerja Rawat Jalan.");
					}
				});
			$(document)
				.off("click.lkr")
				.on("click.lkr", ".sidebar-item-container a, .dropdown-menu a", function (e) {
					if (keadaan.kotor && !window.confirm(__("Ada perubahan yang belum disimpan. Tetap keluar?"))) {
						e.preventDefault();
						e.stopPropagation();
					}
				});
		}

		ikat();
		muatPilihan();

		return {
			segarkan: function () {
				if (!keadaan.pilihan) muatPilihan();
			},
			kotor: function () {
				return keadaan.kotor;
			},
		};
	}
})();
