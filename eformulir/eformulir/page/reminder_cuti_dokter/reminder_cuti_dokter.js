(function () {
	// Page Desk: Reminder Cuti Dokter dan HFIS
	// Dipasang di <app>/<module>/page/reminder_cuti_dokter/reminder_cuti_dokter.js

	var GAYA = "#rcd-hal{font-family:-apple-system,BlinkMacSystemFont,\"Segoe UI\",Inter,Roboto,Helvetica,Arial,sans-serif;font-size:13px;color:#1f272e;line-height:1.45}\n.rcd-bar{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin-bottom:12px}\n.rcd-grup{display:flex;align-items:center;gap:6px}\n.rcd-spacer{flex:1 1 12px}\n.rcd-field{display:flex;align-items:center;gap:6px;font-size:12px;color:#525252}\n.rcd-field label{font-weight:400;white-space:nowrap}\n/* kontrol input sesuai .form-control Frappe */\n#rcd-hal input[type=date],#rcd-hal input[type=time],#rcd-hal input[type=text],#rcd-hal select,#rcd-hal textarea{\n  height:28px;border:1px solid #d1d8dd;border-radius:8px;padding:4px 8px;font-size:13px;color:#1f272e;\n  background:#fff;font-family:inherit;box-shadow:none;outline:none;box-sizing:border-box;width:100%\n}\n#rcd-hal textarea{height:auto;line-height:1.5;resize:vertical}\n#rcd-hal input::placeholder,#rcd-hal textarea::placeholder{color:#a0a4a8}\n#rcd-hal input:focus,#rcd-hal select:focus,#rcd-hal textarea:focus{border-color:#2490ef;box-shadow:0 0 0 2px rgba(36,144,239,.15)}\n#rcd-hal input:disabled{background:#f4f5f6;color:#7c7c7c}\n.rcd-bar input[type=date]{width:auto}\n.rcd-btn{height:28px;padding:0 10px;border:1px solid #d1d8dd;border-radius:8px;background:#fff;color:#1f272e;\n  font-size:12px;font-weight:400;cursor:pointer;white-space:nowrap;box-shadow:none;font-family:inherit}\n.rcd-btn:hover{background:#f4f5f6}\n.rcd-btn:active{background:#eceef0}\n.rcd-btn-utama{background:#2490ef;border-color:#2490ef;color:#fff}\n.rcd-btn-utama:hover{background:#1a7ad4;border-color:#1a7ad4}\n.rcd-btn-ikon{width:28px;padding:0;font-size:14px;line-height:1;display:inline-flex;align-items:center;justify-content:center}\n.rcd-cek{display:flex;align-items:center;gap:6px;font-size:12px;color:#1f272e;cursor:pointer;user-select:none}\n.rcd-cek input{margin:0}\n.rcd-chipbar{display:flex;flex-wrap:wrap;gap:6px;margin-bottom:10px}\n.rcd-chip{display:inline-flex;align-items:center;gap:5px;border-radius:999px;padding:2px 10px;font-size:11px;font-weight:600;border:1px solid transparent}\n.rcd-chip-belum{background:#fff7e6;border-color:#f7d9ae;color:#b25e09}\n.rcd-chip-telat{background:#fdecec;border-color:#f5c2c0;color:#b42318}\n.rcd-chip-sudah{background:#e7f6ec;border-color:#bfe6cd;color:#1b7f4b}\n.rcd-chip-lewat{background:#f2f4f7;border-color:#e4e7ec;color:#475467}\n.rcd-kartu{background:#fff;border:1px solid #d1d8dd;border-radius:8px;box-shadow:0 1px 2px rgba(0,0,0,.04);overflow:auto;max-height:70vh}\n.rcd-tabel{width:100%;border-collapse:separate;border-spacing:0;font-size:12px;min-width:880px}\n.rcd-tabel thead th{position:sticky;top:0;z-index:3;background:#f4f5f6;color:#525252;\n  font-size:11px;font-weight:600;letter-spacing:.02em;text-transform:uppercase;text-align:left;padding:9px 12px;\n  border-bottom:1px solid #d1d8dd;white-space:nowrap}\n.rcd-tabel tbody td{padding:9px 12px;border-bottom:1px solid #eceef0;vertical-align:top;color:#1f272e}\n.rcd-tabel tbody tr:last-child td{border-bottom:0}\n.rcd-tabel tbody tr:hover td{background:#fafafa}\n.rcd-tabel .rcd-teks{max-width:240px;white-space:pre-wrap}\n.rcd-tgl{font-weight:600;color:#1f272e}\n.rcd-meta{color:#7c7c7c;font-size:11px;margin-top:2px}\n.rcd-keg{font-weight:400;font-size:12px;display:block;color:#1f272e}\n.rcd-keg-tutup{color:#b42318}\n.rcd-keg-ingat{color:#b25e09}\n.rcd-keg-buka{color:#1b7f4b}\n.rcd-keg-lain{color:#475467}\n.rcd-hfis{display:inline-flex;align-items:center;gap:4px;margin-top:4px;background:#f4f5f6;color:#525252;border:1px solid #d1d8dd;border-radius:8px;padding:1px 6px;font-size:11px}\n.rcd-hfis-kosong{color:#a0a4a8;font-size:11px;margin-top:4px;font-style:italic}\n.rcd-pil{display:inline-flex;align-items:center;border-radius:999px;padding:2px 9px;font-size:11px;font-weight:600;white-space:nowrap;border:1px solid transparent}\n.rcd-pil-belum{background:#fff7e6;border-color:#f7d9ae;color:#b25e09}\n.rcd-pil-telat{background:#fdecec;border-color:#f5c2c0;color:#b42318}\n.rcd-pil-sudah{background:#e7f6ec;border-color:#bfe6cd;color:#1b7f4b}\n.rcd-pil-dilewati{background:#f2f4f7;border-color:#e4e7ec;color:#475467}\n.rcd-lencana{display:inline-block;background:#f4f5f6;color:#525252;border:1px solid #d1d8dd;border-radius:8px;padding:0 6px;font-size:10px}\n.rcd-buka{color:#7c7c7c;text-decoration:none;font-size:11px}\n.rcd-buka:hover{color:#2490ef;text-decoration:underline}\n.rcd-redup{color:#a0a4a8}\n.rcd-nama{font-weight:600;color:#1f272e}\n.rcd-aksi-sel{white-space:nowrap;text-align:right}\n.rcd-aksi-baris{display:flex;align-items:center;gap:4px;justify-content:flex-end}\n.rcd-btn-mini{height:24px;padding:0 8px;font-size:11px;border-radius:8px;border:1px solid #d1d8dd;background:#fff;color:#1f272e;cursor:pointer;font-family:inherit}\n.rcd-btn-mini:hover{background:#f4f5f6}\n.rcd-btn-mini-ok{border-color:#bfe6cd;color:#1b7f4b}\n.rcd-btn-mini-ok:hover{background:#f2fbf5}\n.rcd-menu-melayang{position:fixed;z-index:1200;min-width:195px;background:#fff;border:1px solid #d1d8dd;border-radius:8px;\n  box-shadow:0 8px 24px rgba(0,0,0,.08);padding:4px}\n.rcd-menu-melayang button{display:block;width:100%;text-align:left;background:transparent;border:0;padding:7px 8px;font-size:12px;\n  color:#1f272e;border-radius:8px;cursor:pointer;font-family:inherit}\n.rcd-menu-melayang button:hover{background:#f4f5f6}\n.rcd-menu-melayang button.rcd-menu-hapus{color:#b42318}\n.rcd-menu-melayang button.rcd-menu-hapus:hover{background:#fdecec}\n.rcd-kosong-besar{padding:32px;text-align:center;color:#7c7c7c;font-size:13px}\n.rcd-modal{position:fixed;inset:0;background:rgba(0,0,0,.4);z-index:1050;display:flex;align-items:flex-start;justify-content:center;padding:40px 16px;overflow:auto}\n.rcd-modal.rcd-modal-tutup{display:none}\n.rcd-dialog{background:#fff;border-radius:8px;max-width:520px;width:100%;box-shadow:0 8px 24px rgba(0,0,0,.16);display:flex;flex-direction:column;overflow:visible}\n.rcd-dialog-head{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:12px 15px;border-bottom:1px solid #d1d8dd;font-size:14px;font-weight:600;color:#1f272e;border-radius:8px 8px 0 0}\n.rcd-dialog-tutup{border:0;background:transparent;color:#7c7c7c;font-size:20px;line-height:1;padding:0 2px;cursor:pointer;font-family:inherit}\n.rcd-dialog-tutup:hover{color:#1f272e}\n.rcd-dialog-body{padding:15px}\n.rcd-section{font-size:11px;font-weight:600;letter-spacing:.02em;text-transform:uppercase;color:#7c7c7c;\n  border-bottom:1px solid #eceef0;padding-bottom:6px;margin:2px 0 14px}\n.rcd-section:not(:first-child){margin-top:18px}\n.rcd-dialog-foot{display:flex;justify-content:flex-end;gap:8px;padding:12px 15px;border-top:1px solid #d1d8dd;background:#fafafa;border-radius:0 0 8px 8px}\n.rcd-dialog-foot .rcd-btn{min-width:72px}\n.rcd-baris{display:flex;flex-direction:column;gap:6px;margin-bottom:14px;flex:1;position:relative}\n.rcd-baris>label{font-size:12px;font-weight:400;color:#525252}\n.rcd-req{color:#e24c4c;font-weight:600}\n.rcd-dua{display:flex;gap:12px}\n.rcd-help{font-size:11px;color:#7c7c7c;line-height:1.5;margin:-4px 0 14px}\n.rcd-cek-kotak{display:flex;align-items:flex-start;gap:8px;font-size:12px;color:#1f272e;cursor:pointer;margin-bottom:6px}\n.rcd-cek-kotak input[type=checkbox]{appearance:none;-webkit-appearance:none;width:14px;height:14px;min-width:14px;border:1px solid #b8c4ce;\n  border-radius:4px;background:#fff;margin:2px 0 0;cursor:pointer;position:relative;box-shadow:none}\n.rcd-cek-kotak input[type=checkbox]:checked{background:#2490ef;border-color:#2490ef}\n.rcd-cek-kotak input[type=checkbox]:checked::after{content:\"\";position:absolute;left:4px;top:1px;width:4px;height:7px;border:solid #fff;border-width:0 2px 2px 0;transform:rotate(45deg)}\n/* field Link bergaya Frappe: input + tombol kecil di kanan yang muncul saat hover/fokus */\n.rcd-kotak-input{position:relative;display:flex;align-items:center;width:100%}\n.rcd-kotak-input input{padding-right:34px}\n.rcd-ambilan{position:absolute;right:2px;top:2px;bottom:2px;width:26px;display:none;align-items:center;justify-content:center;\n  border:0;background:#f4f5f6;border-radius:6px;color:#383838;cursor:pointer;padding:0}\n.rcd-kotak-input:hover .rcd-ambilan,.rcd-kotak-input:focus-within .rcd-ambilan{display:flex}\n.rcd-ambilan:hover{background:#e8eaec}\n.rcd-ambilan svg{display:block;width:12px;height:12px}\n.rcd-opsi{display:none}\n.rcd-opsi-melayang{position:fixed;z-index:1300;background:#fff;border:1px solid #d1d8dd;border-radius:8px;\n  box-shadow:0 8px 24px rgba(0,0,0,.08);max-height:min(60vh,300px);min-width:250px;overflow-y:auto;overflow-x:hidden;padding:4px}\n.rcd-opsi-item{cursor:pointer;padding:8px;border-radius:8px;color:#1f272e;font-size:12px;line-height:1.4}\n.rcd-opsi-item:not(:last-child){margin-bottom:4px}\n.rcd-opsi-item:hover,.rcd-opsi-item.rcd-sorot{background:#f4f5f6}\n.rcd-opsi-item p{margin:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}\n.rcd-opsi-item strong{font-weight:600}\n.rcd-opsi-item .rcd-opsi-kode{display:block;color:#7c7c7c;font-size:11px;font-weight:400}\n.rcd-opsi-kosong{padding:8px;font-size:12px;color:#7c7c7c;font-style:italic;line-height:1.45}\n.rcd-toast{position:fixed;bottom:20px;right:20px;background:#1f272e;color:#fff;padding:9px 14px;border-radius:8px;font-size:12px;\n  z-index:1100;box-shadow:0 8px 24px rgba(0,0,0,.2);max-width:420px}\n@media (max-width:640px){.rcd-dua{flex-direction:column;gap:0}.rcd-toast{left:16px;right:16px;max-width:none}.rcd-modal{padding:16px}}\n\n/* ===== perbaikan tampilan: modal ikut gaya Desk ===== */\n.rcd-dialog{font-family:-apple-system,BlinkMacSystemFont,\"Segoe UI\",Inter,Roboto,Helvetica,Arial,sans-serif;font-size:13px;color:#1f272e;line-height:1.45}\n.rcd-dialog label{font-size:12px;font-weight:400;color:#525252}\n.rcd-dialog input[type=text],.rcd-dialog input[type=time],.rcd-dialog select,.rcd-dialog textarea{\n  height:28px;border:1px solid #d1d8dd;border-radius:8px;padding:4px 8px;font-size:13px;color:#1f272e;background:#fff;\n  font-family:inherit;box-shadow:none;outline:none;box-sizing:border-box;width:100%}\n.rcd-dialog textarea{height:auto;min-height:54px;line-height:1.5;resize:vertical}\n.rcd-dialog input::placeholder,.rcd-dialog textarea::placeholder{color:#a0a4a8}\n.rcd-dialog input:focus,.rcd-dialog select:focus,.rcd-dialog textarea:focus{border-color:#2490ef;box-shadow:0 0 0 2px rgba(36,144,239,.15)}\n.rcd-dialog input:disabled,.rcd-dialog select:disabled,.rcd-dialog textarea:disabled{background:#f4f5f6;color:#7c7c7c}\n.rcd-dialog .rcd-baris{margin-bottom:12px}\n.rcd-dialog .rcd-help{margin:-2px 0 12px}\n/* ===== isian tanggal hh/bb/tttt + tombol kalender ===== */\n.rcd-tgl-kotak{position:relative;display:flex;align-items:center;width:100%}\n.rcd-tgl-kotak input[type=text]{padding-right:34px}\n.rcd-tgl-asli{position:absolute;left:0;top:0;width:100%;height:100%;opacity:0;border:0;padding:0;margin:0;pointer-events:none;box-shadow:none}\n.rcd-tgl-tombol{position:absolute;right:2px;top:2px;bottom:2px;width:26px;display:flex;align-items:center;justify-content:center;\n  border:0;background:#f4f5f6;border-radius:6px;color:#383838;cursor:pointer;padding:0}\n.rcd-tgl-tombol:hover{background:#e8eaec}\n.rcd-tgl-tombol svg{display:block;width:13px;height:13px}\n.rcd-tgl-kotak.rcd-tgl-mati input[type=text]{background:#f4f5f6;color:#7c7c7c;padding-right:8px}\n.rcd-tgl-kotak.rcd-tgl-mati .rcd-tgl-tombol{display:none}\n.rcd-bar .rcd-tgl-kotak{width:132px;flex:0 0 auto}\n@media (max-width:640px){.rcd-bar .rcd-tgl-kotak{width:100%}}\n\n#rcd-hal .rcd-tgl-kotak input[type=text]{padding-right:34px}\n#rcd-hal .rcd-tgl-kotak.rcd-tgl-mati input[type=text]{padding-right:8px;background:#f4f5f6;color:#7c7c7c}\n\n/* ===== tabel reminder: kerapian kolom ===== */\n.rcd-tabel tbody td{overflow-wrap:break-word}\n.rcd-tabel .rcd-nama,.rcd-tabel .rcd-tgl{overflow-wrap:anywhere}\n@media (min-width:701px){\n  .rcd-tabel thead th:first-child{position:sticky;left:0;z-index:4;background:#f4f5f6;box-shadow:1px 0 0 #d1d8dd}\n  .rcd-tabel tbody td:first-child{position:sticky;left:0;z-index:2;background:#fff;box-shadow:1px 0 0 #eceef0}\n  .rcd-tabel tbody tr:hover td:first-child{background:#fafafa}\n}\n/* ===== tabel reminder: mode kartu di HP ===== */\n@media (max-width:700px){\n  .rcd-kartu{max-height:none;overflow:visible;background:transparent;border:0;box-shadow:none}\n  .rcd-tabel{display:block;min-width:0}\n  .rcd-tabel thead{display:none}\n  .rcd-tabel tbody{display:block}\n  .rcd-tabel tbody tr{display:block;margin:0 0 10px;padding:8px 10px;background:#fff;border:1px solid #d1d8dd;border-radius:8px;box-shadow:0 1px 2px rgba(0,0,0,.04)}\n  .rcd-tabel tbody tr:last-child{margin-bottom:0}\n  .rcd-tabel tbody td{display:flex;gap:10px;align-items:flex-start;padding:3px 0;border:0;white-space:normal}\n  .rcd-tabel tbody td:first-child{position:static;background:transparent;box-shadow:none}\n  .rcd-tabel tbody tr:hover td{background:transparent}\n  .rcd-tabel tbody td::before{content:attr(data-label);flex:0 0 78px;color:#7c7c7c;font-size:10px;font-weight:600;\n    letter-spacing:.03em;text-transform:uppercase;line-height:17px}\n  .rcd-tabel tbody td:not([data-label])::before{content:none;display:none}\n  .rcd-tabel .rcd-teks{max-width:none}\n  .rcd-tabel tbody td.rcd-aksi-sel{text-align:left;padding-top:7px}\n  .rcd-tabel tbody td.rcd-aksi-sel::before{content:\"AKSI\";display:block}\n  .rcd-tabel tbody td.rcd-aksi-sel{align-items:center}\n  .rcd-aksi-baris{justify-content:flex-start;flex-wrap:wrap}\n  .rcd-tabel tbody td.rcd-kosong-besar{display:block;padding:22px 6px;text-align:center}\n  .rcd-bar{gap:6px}\n  .rcd-field{width:100%}\n  .rcd-field select{flex:1 1 auto}\n  .rcd-cek{width:100%}\n  .rcd-grup{flex-wrap:wrap}\n  .rcd-spacer{display:none}\n  .rcd-bar .rcd-btn{flex:1 1 auto}\n}\n/* ===== modal: lebar & susunan untuk HP ===== */\n.rcd-dialog{max-width:560px}\n@media (max-width:640px){\n  .rcd-modal{padding:0}\n  .rcd-dialog{max-width:none;width:100%;min-height:100%;border-radius:0;box-shadow:none}\n  .rcd-dialog-head{position:sticky;top:0;z-index:5;background:#fff;border-radius:0}\n  .rcd-dialog-body{padding:14px 14px 2px;flex:1 1 auto}\n  .rcd-dialog-foot{position:sticky;bottom:0;z-index:5;border-radius:0;padding:10px 14px}\n  .rcd-dialog-foot .rcd-btn{flex:1 1 0;min-width:0}\n  .rcd-dua{flex-direction:column;gap:0}\n  .rcd-dua>.rcd-baris{width:100%}\n  .rcd-dialog .rcd-baris{margin-bottom:13px}\n}\n\n/* ===== toolbar reminder: ukuran tulisan & kotak seragam ===== */\n#rcd-hal .rcd-bar .rcd-btn{font-size:12px;height:28px;padding:0 10px}\n#rcd-hal .rcd-bar input[type=text]{font-size:12px;height:28px}\n#rcd-hal .rcd-bar select{font-size:12px;height:28px}\n#rcd-hal .rcd-bar .rcd-field>label{font-size:12px;color:#525252}\n#rcd-hal .rcd-bar .rcd-field{flex:0 1 auto;min-width:0}\n#rcd-hal .rcd-bar .rcd-field select{width:auto;min-width:104px;max-width:220px}\n#rcd-hal .rcd-bar #f-dokter{min-width:150px;max-width:200px}\n#rcd-hal .rcd-bar #f-cuti{min-width:180px;max-width:240px}\n#rcd-hal .rcd-bar .rcd-tgl-kotak{width:118px}\n#rcd-hal .rcd-bar .rcd-cek{font-size:12px}\n#rcd-hal .rcd-bar select:disabled{background:#f4f5f6;color:#a0a4a8}\n#rcd-hal.rcd-mode-cuti .rcd-grup{opacity:.45}\n#rcd-hal.rcd-mode-cuti .rcd-grup .rcd-btn{pointer-events:none}\n.rcd-chip-cuti{background:#eaf3fe;border-color:#c7dffa;color:#1a6fbf}\n@media (max-width:700px){\n  #rcd-hal .rcd-bar .rcd-field{flex:1 1 46%;min-width:0;width:auto;flex-direction:column;align-items:stretch;gap:3px}\n  #rcd-hal .rcd-bar .rcd-field select,#rcd-hal .rcd-bar #f-dokter,#rcd-hal .rcd-bar #f-cuti{width:100%;max-width:none;min-width:0}\n  #rcd-hal .rcd-bar .rcd-grup{width:100%}\n  #rcd-hal .rcd-bar .rcd-tgl-kotak{flex:1 1 auto;width:auto}\n  #rcd-hal .rcd-bar .rcd-cek{flex:1 1 100%}\n  #rcd-hal .rcd-bar #rcd-muat,#rcd-hal .rcd-bar #rcd-tambah-buka{flex:1 1 0}\n  #rcd-hal .rcd-bar .rcd-btn{flex:0 0 auto}\n  #rcd-hal .rcd-bar #rcd-muat,#rcd-hal .rcd-bar #rcd-tambah-buka{flex:1 1 0}\n}\n\n/* ===== judul halaman proporsional ===== */\n.page-header-wrapper{margin:0;padding:0}\n.page-header-wrapper .page-header{margin:0 0 12px}\n.page-header-wrapper .page-header h1{font-size:20px;line-height:1.3;font-weight:600;letter-spacing:-.01em;margin:0;color:#1f272e}\n@media (max-width:640px){.page-header-wrapper .page-header h1{font-size:17px}}\n/* ===== kotak pilihan proporsional ===== */\n.rcd-bar{background:#fafbfc;border:1px solid #e5e7eb;border-radius:10px;padding:8px 10px;margin-bottom:10px;row-gap:8px}\n#rcd-hal .rcd-bar .rcd-field{gap:6px}\n#rcd-hal .rcd-bar .rcd-field>label{line-height:1}\n#rcd-hal .rcd-bar #f-status{width:auto;min-width:104px;max-width:104px}\n#rcd-hal .rcd-bar #f-dokter{width:auto;min-width:190px;max-width:210px}\n#rcd-hal .rcd-bar #f-cuti{width:auto;min-width:255px;max-width:275px}\n#rcd-hal .rcd-bar .rcd-tgl-kotak{width:120px}\n#rcd-hal .rcd-bar .rcd-cek{white-space:nowrap;line-height:1}\n@media (max-width:700px){\n  #rcd-hal .rcd-bar #f-status,#rcd-hal .rcd-bar #f-dokter,#rcd-hal .rcd-bar #f-cuti{width:100%;max-width:none;min-width:0}\n  #rcd-hal .rcd-bar .rcd-cek{white-space:normal}\n}\n\n/* ===== penyempurnaan lebar kotak pilihan ===== */\n#rcd-hal .rcd-bar .rcd-field select{flex:0 0 auto}\n#rcd-hal .rcd-bar #f-status{width:auto;min-width:100px;max-width:none}\n#rcd-hal .rcd-bar #f-dokter{width:auto;min-width:190px;max-width:210px}\n#rcd-hal .rcd-bar #f-cuti{width:auto;min-width:230px;max-width:none}\n@media (max-width:700px){\n  #rcd-hal .rcd-bar #f-status,#rcd-hal .rcd-bar #f-dokter,#rcd-hal .rcd-bar #f-cuti{flex:1 1 auto;width:100%;max-width:none;min-width:0}\n}\n\n/* ===== proporsi toolbar: kolom elastis + ikon kalender menyatu ===== */\n.rcd-bar .rcd-grup{padding-right:10px;border-right:1px solid #eceef0;margin-right:2px}\n.rcd-bar .rcd-tgl-tombol{background:transparent;width:24px;border-radius:6px;color:#8a9199}\n.rcd-bar .rcd-tgl-tombol:hover{background:#eef0f2;color:#1f272e}\n.rcd-bar .rcd-tgl-tombol svg{width:14px;height:14px}\n#rcd-hal .rcd-bar .rcd-tgl-kotak input[type=text]{padding-right:28px}\n#rcd-hal .rcd-bar .rcd-field-dokter{flex:1 1 180px;min-width:140px}\n#rcd-hal .rcd-bar .rcd-field-dokter select{width:100%;max-width:none;min-width:0}\n#rcd-hal .rcd-bar .rcd-field-cuti{flex:0 0 auto}\n#rcd-hal .rcd-bar .rcd-btn-utama{font-weight:500;padding:0 12px}\n@media (max-width:700px){\n  #rcd-hal .rcd-bar .rcd-field-dokter{flex:1 1 46%;min-width:0}\n  .rcd-bar .rcd-grup{padding-right:0;border-right:0;margin-right:0}\n}\n\n/* ===== lebar kotak Cuti dipatok, kolom Dokter lega ===== */\n#rcd-hal .rcd-bar .rcd-field-cuti{flex:0 0 auto}\n#rcd-hal .rcd-bar #f-cuti{width:auto;min-width:190px;max-width:235px}\n@media (max-width:700px){\n  #rcd-hal .rcd-bar #f-cuti{flex:1 1 auto;width:100%;max-width:none;min-width:0}\n}\n\n/* ===== kolom Dokter benar-benar mengisi sisa baris ===== */\n#rcd-hal .rcd-bar #f-dokter{width:auto;min-width:0;max-width:none}\n#rcd-hal .rcd-bar .rcd-field-dokter select{flex:1 1 auto;width:auto;max-width:none;min-width:0}\n@media (max-width:700px){\n  #rcd-hal .rcd-bar .rcd-field-dokter select{flex:1 1 auto;width:100%}\n}\n\n/* ===== jejak pendaftaran kembali HFIS ===== */\n.rcd-hfis-daftar{display:inline-flex;align-items:center;gap:4px;margin:4px 0 0 4px;background:#e7f6ec;color:#1b7f4b;border:1px solid #bfe6cd;border-radius:8px;padding:1px 6px;font-size:11px;cursor:help}\n.rcd-hfis-ubah{display:inline-flex;align-items:center;gap:4px;margin:4px 0 0 4px;background:#fff7e6;color:#b25e09;border:1px solid #f7d9ae;border-radius:8px;padding:1px 6px;font-size:11px;cursor:help}\n\n/* ===== penyelaras tampilan: mengikuti ilustrasi panduan wiki ===== */\n#rcd-hal .rcd-bar{background:#ffffff;border:1px solid #e2e6ea;border-radius:10px}\n#rcd-hal .rcd-kartu{border:1px solid #e2e6ea;border-radius:10px}\n#rcd-hal .rcd-tabel thead th{position:sticky;top:0;z-index:3;background:#f4f6f8;background-clip:padding-box;\n  color:#525252;font-size:11.5px;font-weight:600;letter-spacing:.01em;text-transform:none;line-height:16px;\n  height:34px;padding:9px 12px;vertical-align:middle;white-space:nowrap;border-bottom:1px solid #e2e6ea}\n#rcd-hal .rcd-tabel thead th:first-child{left:0;z-index:4;background:#f4f6f8;\n  box-shadow:1px 0 0 #e9edf1;border-top-left-radius:9px}\n#rcd-hal .rcd-tabel thead th:last-child{text-align:right;border-top-right-radius:9px}\n#rcd-hal .rcd-tabel tbody td{padding:11px 12px;font-size:12px;border-bottom:1px solid #eef0f2}\n#rcd-hal .rcd-keg,#rcd-hal .rcd-keg-tutup,#rcd-hal .rcd-keg-ingat,#rcd-hal .rcd-keg-buka,#rcd-hal .rcd-keg-lain{color:#1f272e}\n#rcd-hal .rcd-chip-belum{background:#eef0f2;border-color:#e0e4e8;color:#525252}\n#rcd-hal .rcd-chip-lewat{background:#fdf1dc;border-color:#f5dcb4;color:#a56a06}\n#rcd-hal .rcd-pil-belum{background:#eef0f2;border-color:#e0e4e8;color:#525252}\n#rcd-hal .rcd-pil-dilewati{background:#fdf1dc;border-color:#f5dcb4;color:#a56a06}\n#rcd-hal .rcd-pil-telat{border:0;background:transparent;padding:2px 0;color:#c0392b;\n  font-size:10.5px;font-weight:700;letter-spacing:.02em;text-transform:uppercase}\n#rcd-hal .rcd-pil-telat::after{content:\"Belum\";margin-left:8px;background:#eef0f2;border:1px solid #e0e4e8;\n  color:#525252;border-radius:999px;padding:2px 9px;font-size:11px;font-weight:600;\n  letter-spacing:0;text-transform:none;vertical-align:middle}\n#rcd-hal .rcd-pil{vertical-align:middle}\n#rcd-hal .rcd-tabel tbody td.rcd-aksi-sel{text-align:right;white-space:nowrap}\n#rcd-hal .rcd-aksi-baris{display:flex;align-items:center;justify-content:flex-end;gap:4px}\n#rcd-hal .rcd-btn-mini{height:24px;padding:0 8px;border:0;border-radius:6px;background:transparent;\n  color:#2490ef;font-size:12px;font-weight:500;line-height:24px;white-space:nowrap}\n#rcd-hal .rcd-btn-mini:hover{background:#eaf3fe;color:#1a7ad4;text-decoration:none}\n#rcd-hal .rcd-btn-mini:active{background:#dcecfd}\n#rcd-hal .rcd-btn-mini-ok{color:#2490ef}\n#rcd-hal .rcd-btn-mini[data-menu=\"1\"]{width:24px;padding:0;color:#8a9199;font-size:15px;text-align:center}\n#rcd-hal .rcd-btn-mini[data-menu=\"1\"]:hover{background:#eef0f2;color:#1f272e}\n@media (max-width:700px){\n  #rcd-hal .rcd-tabel tbody td.rcd-aksi-sel{text-align:left}\n  #rcd-hal .rcd-aksi-baris{justify-content:flex-start;gap:6px}\n}\n\n/* ===== baris Pengajuan HFIS: dibedakan karena wajib H-1 (kalau terlewat dokter tidak bisa praktik besoknya) ===== */\n#rcd-hal .rcd-tabel tbody tr.rcd-baris-hfis td{background:#eef3fd}\n#rcd-hal .rcd-tabel tbody tr.rcd-baris-hfis:hover td{background:#e3ecfb}\n#rcd-hal .rcd-tabel tbody tr.rcd-baris-hfis td:first-child{box-shadow:inset 3px 0 0 #4a6fd4,1px 0 0 #eceef0}\n#rcd-hal .rcd-tabel tbody tr.rcd-baris-hfis .rcd-keg{color:#2a4a9a;font-weight:600}\n.rcd-legenda{display:flex;align-items:flex-start;gap:8px;margin:0 0 8px;padding:7px 10px;background:#eef3fd;border:1px solid #c3d4f6;border-radius:8px;color:#2a4a9a;font-size:11px;line-height:1.5}\n.rcd-legenda-warna{flex:0 0 10px;width:10px;height:10px;margin-top:3px;border-radius:3px;background:#4a6fd4}\n@media (max-width:700px){\n  #rcd-hal .rcd-tabel tbody tr.rcd-baris-hfis{background:#eef3fd;border-color:#c3d4f6}\n  #rcd-hal .rcd-tabel tbody tr.rcd-baris-hfis td{background:transparent}\n  #rcd-hal .rcd-tabel tbody tr.rcd-baris-hfis td:first-child{box-shadow:none}\n  #rcd-hal .rcd-tabel tbody tr.rcd-baris-hfis:hover td{background:transparent}\n}\n\n/* ===== filter dokter & cuti bisa diketik (select asli disembunyikan) ===== */\n#rcd-hal .rcd-bar .rcd-sel-asli{display:none !important}\n#rcd-hal .rcd-bar #f-dokter-cari,#rcd-hal .rcd-bar #f-cuti-cari{\n  width:auto;min-width:190px;max-width:210px;height:28px;padding:0 8px;border:1px solid #d1d8dd;border-radius:8px;\n  background:#fff;color:#1f272e;font-size:12px;font-family:inherit;box-shadow:none;outline:none;box-sizing:border-box}\n#rcd-hal .rcd-bar #f-cuti-cari{min-width:255px;max-width:275px}\n#rcd-hal .rcd-bar #f-dokter-cari::placeholder,#rcd-hal .rcd-bar #f-cuti-cari::placeholder{color:#a0a4a8}\n#rcd-hal .rcd-bar #f-dokter-cari:focus,#rcd-hal .rcd-bar #f-cuti-cari:focus{border-color:#2490ef;box-shadow:0 0 0 2px rgba(36,144,239,.15)}\n#rcd-hal .rcd-bar #f-dokter-cari:disabled,#rcd-hal .rcd-bar #f-cuti-cari:disabled{background:#f4f5f6;color:#7c7c7c;cursor:not-allowed}\n@media (max-width:700px){\n  #rcd-hal .rcd-bar #f-dokter-cari,#rcd-hal .rcd-bar #f-cuti-cari{width:100%;max-width:none;min-width:0}\n}\n\n/* ===== container halaman Desk: jarak dari tepi & judul ===== */\n.rcd-page-main{padding:var(--padding-lg,16px) var(--padding-md,12px) var(--padding-xl,28px);min-width:0}\n.rcd-page-main .rcd-bar{margin-bottom:12px}\n@media (max-width:700px){.rcd-page-main{padding:10px 10px 24px}}\n\n/* ===== UX aksi baris: label kata kerja, target ketuk, menu, undo ===== */\n#rcd-hal .rcd-btn-mini{color:#383838;font-weight:500}\n#rcd-hal .rcd-btn-mini:hover{background:#eef0f2;color:#1f272e}\n#rcd-hal .rcd-btn-mini-ok{color:#1b7f4b}\n#rcd-hal .rcd-btn-mini-ok:hover{background:#f2fbf5;color:#15663c}\n#rcd-hal .rcd-aksi-baris{gap:2px}\n#rcd-hal .rcd-btn-mini[data-menu=\"1\"]{color:#6b7580}\n#rcd-hal .rcd-btn-mini:disabled{color:#a0a4a8;background:transparent;cursor:default}\n.rcd-menu-melayang .rcd-menu-pisah{border-top:1px solid #eceef0;margin-top:4px;padding-top:5px}\n.rcd-menu-melayang button:focus-visible{outline:2px solid #2490ef;outline-offset:-2px}\n.rcd-toast{display:flex;align-items:center;gap:10px}\n.rcd-toast-aksi{border:0;background:#fff;color:#1f272e;border-radius:6px;padding:3px 9px;font-size:11px;font-weight:600;cursor:pointer;font-family:inherit;white-space:nowrap}\n.rcd-toast-aksi:hover{background:#e8eaec}\n/* ===== toolbar: bersihkan filter & muat ulang bentuk ikon ===== */\n#rcd-hal .rcd-btn-ikon{display:inline-flex;align-items:center;justify-content:center}\n#rcd-hal .rcd-btn-ikon svg{width:14px;height:14px;display:block}\n#rcd-hal .rcd-bersih-mati{display:none}\n/* ===== ringkasan: chip filter aktif + hitungan ===== */\n#rcd-hal .rcd-chipbar{align-items:center}\n#rcd-hal .rcd-chip-aktif{background:#eaf3fe;border-color:#c7dffa;color:#1a6fbf;font-weight:500}\n#rcd-hal .rcd-chip-x{border:0;background:transparent;color:inherit;font-size:14px;line-height:1;padding:0 0 1px 1px;margin:0;cursor:pointer;font-family:inherit;opacity:.75}\n#rcd-hal .rcd-chip-x:hover{opacity:1}\n#rcd-hal .rcd-hitung{display:inline-flex;align-items:center;flex-wrap:wrap;gap:6px;margin-left:auto}\n#rcd-hal .rcd-hitung-total{color:#7c7c7c;font-size:11px;white-space:nowrap}\n#rcd-hal .rcd-bersih-filter{border:0;background:transparent;color:#2490ef;font-size:11px;font-weight:500;cursor:pointer;font-family:inherit;padding:3px 6px;border-radius:6px;white-space:nowrap}\n#rcd-hal .rcd-bersih-filter:hover{background:#eaf3fe}\n/* ===== bar pilihan massal ===== */\n#rcd-hal .rcd-pilih-bar{display:flex;align-items:center;gap:8px;margin:0 0 8px;padding:7px 10px;background:#f4f9ff;border:1px solid #c7dffa;border-radius:8px;font-size:12px;color:#1a6fbf}\n#rcd-hal .rcd-pilih-bar-mati{display:none}\n#rcd-hal .rcd-pilih-bar .rcd-btn{height:26px;font-size:12px}\n#rcd-hal .rcd-pilih-bar .rcd-btn:disabled{opacity:.55;cursor:default}\n/* ===== checkbox pilih baris ===== */\n#rcd-hal .rcd-pilih-sel input[type=checkbox]{appearance:none;-webkit-appearance:none;width:14px;height:14px;min-width:14px;border:1px solid #b8c4ce;border-radius:4px;background:#fff;margin:0;cursor:pointer;position:relative;box-shadow:none;vertical-align:middle}\n#rcd-hal .rcd-pilih-sel input[type=checkbox]:checked{background:#2490ef;border-color:#2490ef}\n#rcd-hal .rcd-pilih-sel input[type=checkbox]:checked::after{content:\"\";position:absolute;left:4px;top:1px;width:4px;height:7px;border:solid #fff;border-width:0 2px 2px 0;transform:rotate(45deg)}\n#rcd-hal .rcd-pilih-sel input[type=checkbox]:indeterminate{background:#2490ef;border-color:#2490ef}\n#rcd-hal .rcd-pilih-sel input[type=checkbox]:indeterminate::after{content:\"\";position:absolute;left:3px;top:6px;width:8px;height:2px;background:#fff;border-radius:1px}\n#rcd-hal .rcd-pilih-sel input[type=checkbox]:disabled{border-color:#e0e4e8;background:#f4f5f6;cursor:default}\n#rcd-hal .rcd-pilih-sel input[type=checkbox]:focus-visible{outline:2px solid #2490ef;outline-offset:1px}\n/* ===== kolom pilih + kolom Tanggal tetap sticky ===== */\n#rcd-hal .rcd-tabel thead th.rcd-pilih-sel,#rcd-hal .rcd-tabel tbody td.rcd-pilih-sel{width:34px;min-width:34px;padding-left:11px;padding-right:4px}\n#rcd-hal .rcd-tabel tbody td.rcd-pilih-sel{vertical-align:middle}\n@media (min-width:701px){\n  #rcd-hal .rcd-tabel{min-width:920px}\n  #rcd-hal .rcd-tabel thead th.rcd-pilih-sel{position:sticky;left:0;z-index:5;background:#f4f6f8;box-shadow:1px 0 0 #e9edf1}\n  #rcd-hal .rcd-tabel tbody td.rcd-pilih-sel{position:sticky;left:0;z-index:3;background:#fff;box-shadow:1px 0 0 #eceef0}\n  #rcd-hal .rcd-tabel thead th:nth-child(2){position:sticky;left:34px;z-index:4;background:#f4f6f8}\n  #rcd-hal .rcd-tabel tbody td:nth-child(2){position:sticky;left:34px;z-index:2;background:#fff;box-shadow:1px 0 0 #eceef0}\n  #rcd-hal .rcd-tabel tbody tr:hover td.rcd-pilih-sel,#rcd-hal .rcd-tabel tbody tr:hover td:nth-child(2){background:#fafafa}\n  #rcd-hal .rcd-tabel tbody tr.rcd-baris-hfis td.rcd-pilih-sel,#rcd-hal .rcd-tabel tbody tr.rcd-baris-hfis td:nth-child(2){background:#eef3fd}\n  #rcd-hal .rcd-tabel tbody tr.rcd-baris-dipilih td.rcd-pilih-sel,#rcd-hal .rcd-tabel tbody tr.rcd-baris-dipilih td:nth-child(2){background:#f2f8ff}\n}\n/* ===== baris terpilih ===== */\n#rcd-hal .rcd-tabel tbody tr.rcd-baris-dipilih td{background:#f2f8ff}\n#rcd-hal .rcd-tabel tbody tr.rcd-baris-dipilih:hover td{background:#e9f3ff}\n/* ===== indikator memuat ===== */\n#rcd-hal.rcd-memuat .rcd-kartu{opacity:.55;transition:opacity .12s}\n@media (max-width:700px){\n  #rcd-hal .rcd-btn-mini{height:34px;line-height:32px;padding:0 12px;font-size:12px}\n  #rcd-hal .rcd-btn-mini[data-menu=\"1\"]{width:34px;font-size:16px}\n  #rcd-hal .rcd-aksi-baris{gap:6px}\n  #rcd-hal .rcd-pilih-bar{flex-wrap:wrap}\n  #rcd-hal .rcd-pilih-bar .rcd-btn{flex:1 1 0}\n  #rcd-hal .rcd-hitung{margin-left:0}\n  #rcd-hal .rcd-tabel tbody td.rcd-pilih-sel{padding-top:7px}\n}\n/* ===== ikon toolbar: chevron & muat ulang lebih besar ===== */\n#rcd-hal .rcd-bar .rcd-btn-ikon{width:28px;height:28px;padding:0}\n#rcd-hal .rcd-bar .rcd-btn-ikon svg{width:18px;height:18px}\n#rcd-hal .rcd-bar #rcd-hari-lalu svg,#rcd-hal .rcd-bar #rcd-hari-depan svg{width:18px;height:18px}";

	var MARKUP = "<div id=\"rcd-hal\">\n  <div class=\"rcd-bar\">\n    <div class=\"rcd-grup\">\n      <button type=\"button\" id=\"rcd-hari-lalu\" class=\"rcd-btn rcd-btn-ikon\" title=\"Hari sebelumnya\" aria-label=\"Hari sebelumnya\"><svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2.4\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M15 18l-6-6 6-6\"></path></svg></button>\n      <div class=\"rcd-tgl-kotak\"><input type=\"text\" id=\"f-tanggal\" title=\"Tanggal kegiatan\" aria-label=\"Tanggal kegiatan\" inputmode=\"numeric\" autocomplete=\"off\" placeholder=\"hh/bb/tttt\" maxlength=\"10\"><input type=\"date\" id=\"sel-f-tanggal\" class=\"rcd-tgl-asli\" tabindex=\"-1\" aria-hidden=\"true\"><button type=\"button\" class=\"rcd-tgl-tombol\" data-pilih=\"f-tanggal\" aria-label=\"Buka kalender\" tabindex=\"-1\"><svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><rect x=\"3\" y=\"4\" width=\"18\" height=\"18\" rx=\"2\"></rect><path d=\"M16 2v4M8 2v4M3 10h18\"></path></svg></button></div>\n      <button type=\"button\" id=\"rcd-hari-depan\" class=\"rcd-btn rcd-btn-ikon\" title=\"Hari berikutnya\" aria-label=\"Hari berikutnya\"><svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2.4\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M9 18l6-6-6-6\"></path></svg></button>\n      <button type=\"button\" id=\"rcd-hari-ini\" class=\"rcd-btn\">Hari ini</button>\n    </div>\n    <div class=\"rcd-field\"><label for=\"f-status\">Status</label><select id=\"f-status\">\n      <option value=\"Belum\">Belum</option>\n      <option value=\"Sudah\">Sudah</option>\n      <option value=\"Dilewati\">Dilewati</option>\n      <option value=\"Semua\">Semua</option>\n    </select></div>\n    <div class=\"rcd-field rcd-field-dokter\"><label for=\"f-dokter-cari\">Dokter</label><input type=\"text\" id=\"f-dokter-cari\" autocomplete=\"off\" placeholder=\"Semua dokter\" role=\"combobox\" aria-expanded=\"false\" aria-controls=\"rcd-cari-melayang\" title=\"Klik lalu ketik nama dokter\"><select id=\"f-dokter\" class=\"rcd-sel-asli\" tabindex=\"-1\" aria-hidden=\"true\"><option value=\"\">Semua dokter</option></select></div>\n    <div class=\"rcd-field rcd-field-cuti\"><label for=\"f-cuti-cari\">Cuti</label><input type=\"text\" id=\"f-cuti-cari\" autocomplete=\"off\" placeholder=\"Per tanggal\" role=\"combobox\" aria-expanded=\"false\" aria-controls=\"rcd-cari-melayang\" title=\"Pilih dokter dulu, lalu ketik periode atau nomor cutinya\" disabled><select id=\"f-cuti\" class=\"rcd-sel-asli\" tabindex=\"-1\" aria-hidden=\"true\" title=\"Pilih dokter dulu, lalu pilih cutinya\"><option value=\"\">Per tanggal</option></select></div>\n    <label class=\"rcd-cek\" title=\"Hanya tampilkan baris pengajuan HFIS\"><input type=\"checkbox\" id=\"f-aktifkan\"> Pengajuan HFIS</label>\n    <label class=\"rcd-cek\"><input type=\"checkbox\" id=\"f-terlewat\"> Tampilkan yang terlewat</label>\n    <span class=\"rcd-spacer\"></span>\n    <button type=\"button\" id=\"rcd-bersih\" class=\"rcd-btn rcd-bersih-mati\" title=\"Kembalikan semua filter ke awal\">Bersihkan filter</button>\n    <button type=\"button\" id=\"rcd-muat\" class=\"rcd-btn rcd-btn-ikon\" title=\"Muat ulang\" aria-label=\"Muat ulang\"><svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M21 12a9 9 0 1 1-3-6.7\"></path><path d=\"M21 3v6h-6\"></path></svg></button>\n    <button type=\"button\" id=\"rcd-tambah-buka\" class=\"rcd-btn rcd-btn-utama\">+ Tambah cuti</button>\n  </div>\n\n  <div class=\"rcd-chipbar\" id=\"rcd-ringkas\"></div>\n  <div class=\"rcd-pilih-bar rcd-pilih-bar-mati\" id=\"rcd-pilih-bar\"><span class=\"rcd-pilih-info\"><strong id=\"rcd-pilih-jumlah\">0</strong> baris dipilih</span><span class=\"rcd-spacer\"></span><button type=\"button\" class=\"rcd-btn\" id=\"rcd-pilih-bersih\">Bersihkan pilihan</button><button type=\"button\" class=\"rcd-btn rcd-btn-utama\" id=\"rcd-pilih-tandai\">Tandai sudah</button></div>\n  <div class=\"rcd-legenda\"><span class=\"rcd-legenda-warna\"></span><span>Baris berlatar biru = <strong>Pengajuan HFIS</strong> \u2014 wajib diajukan H-1. Kalau terlewat, dokter tidak bisa praktik besoknya.</span></div>\n\n  <div class=\"rcd-kartu\">\n    <table class=\"rcd-tabel\">\n      <thead>\n        <tr>\n          <th class=\"rcd-pilih-sel\"><input type=\"checkbox\" id=\"rcd-pilih-semua\" title=\"Pilih semua baris yang belum ditandai\" aria-label=\"Pilih semua baris yang belum ditandai\"></th>\n          <th>Tanggal</th>\n          <th>Jam</th>\n          <th>Dokter</th>\n          <th>Kegiatan &amp; Jam HFIS</th>\n          <th>Status</th>\n          <th>Catatan Petugas</th>\n          <th style=\"text-align:right\">Aksi</th>\n        </tr>\n      </thead>\n      <tbody id=\"rcd-tbody\">\n        <tr><td colspan=\"8\" class=\"rcd-kosong-besar\">Memuat data&hellip;</td></tr>\n      </tbody>\n    </table>\n  </div>\n</div>\n\n<div id=\"rcd-form-cuti\" class=\"rcd-modal rcd-modal-tutup\">\n  <div class=\"rcd-dialog\" role=\"dialog\" aria-modal=\"true\" aria-labelledby=\"c-judul\">\n    <div class=\"rcd-dialog-head\">\n      <span id=\"c-judul\">Tambah Cuti Dokter</span>\n      <button type=\"button\" class=\"rcd-dialog-tutup\" id=\"c-tutup\" title=\"Tutup\">&times;</button>\n    </div>\n    <div class=\"rcd-dialog-body\">\n      <div class=\"rcd-section\">Data Cuti</div>\n      <div class=\"rcd-baris\">\n        <label for=\"c-dokter-cari\">Dokter <span class=\"rcd-req\">*</span></label>\n        <div class=\"rcd-kotak-input\">\n          <input type=\"text\" id=\"c-dokter-cari\" autocomplete=\"off\" placeholder=\"Pilih dokter\">\n          <button type=\"button\" class=\"rcd-ambilan\" id=\"c-dokter-ambilan\" tabindex=\"-1\" aria-label=\"Buka daftar dokter\"><svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M6 9l6 6 6-6\"></path></svg></button>\n        </div>\n      </div>\n      <div class=\"rcd-dua\">\n        <div class=\"rcd-baris\"><label for=\"c-mulai\">Cuti Mulai <span class=\"rcd-req\">*</span></label><div class=\"rcd-tgl-kotak\"><input type=\"text\" id=\"c-mulai\" inputmode=\"numeric\" autocomplete=\"off\" placeholder=\"hh/bb/tttt\" maxlength=\"10\"><input type=\"date\" id=\"sel-c-mulai\" class=\"rcd-tgl-asli\" tabindex=\"-1\" aria-hidden=\"true\"><button type=\"button\" class=\"rcd-tgl-tombol\" data-pilih=\"c-mulai\" aria-label=\"Buka kalender\" tabindex=\"-1\"><svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><rect x=\"3\" y=\"4\" width=\"18\" height=\"18\" rx=\"2\"></rect><path d=\"M16 2v4M8 2v4M3 10h18\"></path></svg></button></div></div>\n        <div class=\"rcd-baris\"><label for=\"c-sampai\">Cuti Sampai <span class=\"rcd-req\">*</span></label><div class=\"rcd-tgl-kotak\"><input type=\"text\" id=\"c-sampai\" inputmode=\"numeric\" autocomplete=\"off\" placeholder=\"hh/bb/tttt\" maxlength=\"10\"><input type=\"date\" id=\"sel-c-sampai\" class=\"rcd-tgl-asli\" tabindex=\"-1\" aria-hidden=\"true\"><button type=\"button\" class=\"rcd-tgl-tombol\" data-pilih=\"c-sampai\" aria-label=\"Buka kalender\" tabindex=\"-1\"><svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><rect x=\"3\" y=\"4\" width=\"18\" height=\"18\" rx=\"2\"></rect><path d=\"M16 2v4M8 2v4M3 10h18\"></path></svg></button></div></div>\n      </div>\n      <div class=\"rcd-baris\">\n        <label for=\"c-pengganti-cari\">Dokter Pengganti</label>\n        <div class=\"rcd-kotak-input\">\n          <input type=\"text\" id=\"c-pengganti-cari\" autocomplete=\"off\" placeholder=\"Pilih dokter pengganti (opsional)\">\n          <button type=\"button\" class=\"rcd-ambilan\" id=\"c-pengganti-ambilan\" tabindex=\"-1\" aria-label=\"Buka daftar dokter pengganti\"><svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M6 9l6 6 6-6\"></path></svg></button>\n        </div>\n      </div>\n\n      <div class=\"rcd-section\">Catatan</div>\n      <div class=\"rcd-help\">Hari praktik diambil dari Jadwal Praktik Dokter; hari Minggu dan libur nasional dilewati. Baris &ldquo;Pengajuan HFIS&rdquo; otomatis dijadwalkan H-1 sebelum praktik kembali.</div>\n      <div class=\"rcd-baris\"><label for=\"c-catatan\">Catatan</label><textarea id=\"c-catatan\" rows=\"2\" placeholder=\"Opsional\"></textarea></div>\n    </div>\n    <div class=\"rcd-dialog-foot\">\n      <button type=\"button\" id=\"c-batal\" class=\"rcd-btn\">Batal</button>\n      <button type=\"button\" id=\"c-simpan\" class=\"rcd-btn rcd-btn-utama\">Simpan</button>\n    </div>\n  </div>\n</div>\n\n<div id=\"rcd-periode\" class=\"rcd-modal rcd-modal-tutup\">\n  <div class=\"rcd-dialog\" role=\"dialog\" aria-modal=\"true\" aria-labelledby=\"p-judul\">\n    <div class=\"rcd-dialog-head\">\n      <span id=\"p-judul\">Ubah Periode Cuti</span>\n      <button type=\"button\" class=\"rcd-dialog-tutup\" id=\"p-tutup\" title=\"Tutup\">&times;</button>\n    </div>\n    <div class=\"rcd-dialog-body\">\n      <div class=\"rcd-baris\"><label for=\"p-cuti\">No. Cuti</label><input type=\"text\" id=\"p-cuti\" disabled></div>\n      <div class=\"rcd-dua\">\n        <div class=\"rcd-baris\"><label for=\"p-mulai\">Cuti Mulai <span class=\"rcd-req\">*</span></label><div class=\"rcd-tgl-kotak\"><input type=\"text\" id=\"p-mulai\" inputmode=\"numeric\" autocomplete=\"off\" placeholder=\"hh/bb/tttt\" maxlength=\"10\"><input type=\"date\" id=\"sel-p-mulai\" class=\"rcd-tgl-asli\" tabindex=\"-1\" aria-hidden=\"true\"><button type=\"button\" class=\"rcd-tgl-tombol\" data-pilih=\"p-mulai\" aria-label=\"Buka kalender\" tabindex=\"-1\"><svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><rect x=\"3\" y=\"4\" width=\"18\" height=\"18\" rx=\"2\"></rect><path d=\"M16 2v4M8 2v4M3 10h18\"></path></svg></button></div></div>\n        <div class=\"rcd-baris\"><label for=\"p-sampai\">Cuti Sampai <span class=\"rcd-req\">*</span></label><div class=\"rcd-tgl-kotak\"><input type=\"text\" id=\"p-sampai\" inputmode=\"numeric\" autocomplete=\"off\" placeholder=\"hh/bb/tttt\" maxlength=\"10\"><input type=\"date\" id=\"sel-p-sampai\" class=\"rcd-tgl-asli\" tabindex=\"-1\" aria-hidden=\"true\"><button type=\"button\" class=\"rcd-tgl-tombol\" data-pilih=\"p-sampai\" aria-label=\"Buka kalender\" tabindex=\"-1\"><svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><rect x=\"3\" y=\"4\" width=\"18\" height=\"18\" rx=\"2\"></rect><path d=\"M16 2v4M8 2v4M3 10h18\"></path></svg></button></div></div>\n      </div>\n      <div class=\"rcd-help\">Tanggal seluruh baris reminder cuti ini disesuaikan otomatis (massal). Status hanya bertahan pada baris yang tanggalnya tidak berubah.</div>\n    </div>\n    <div class=\"rcd-dialog-foot\">\n      <button type=\"button\" id=\"p-batal\" class=\"rcd-btn\">Batal</button>\n      <button type=\"button\" id=\"p-simpan\" class=\"rcd-btn rcd-btn-utama\">Simpan</button>\n    </div>\n  </div>\n</div>\n\n<div id=\"rcd-form\" class=\"rcd-modal rcd-modal-tutup\">\n  <div class=\"rcd-dialog\" role=\"dialog\" aria-modal=\"true\" aria-labelledby=\"f-judul\">\n    <div class=\"rcd-dialog-head\">\n      <span id=\"f-judul\">Ubah Baris Reminder</span>\n      <button type=\"button\" class=\"rcd-dialog-tutup\" id=\"f-tutup\" title=\"Tutup\">&times;</button>\n    </div>\n    <div class=\"rcd-dialog-body\">\n      <div class=\"rcd-help\" id=\"rcd-f-sub\"></div>\n      <div class=\"rcd-baris\"><label for=\"rcd-f-cuti\">No. Cuti</label><input type=\"text\" id=\"rcd-f-cuti\" disabled></div>\n      <div class=\"rcd-dua\">\n        <div class=\"rcd-baris\"><label for=\"f-tgl-baris\">Tanggal</label><div class=\"rcd-tgl-kotak\"><input type=\"text\" id=\"f-tgl-baris\" inputmode=\"numeric\" autocomplete=\"off\" placeholder=\"hh/bb/tttt\" maxlength=\"10\"><input type=\"date\" id=\"sel-f-tgl-baris\" class=\"rcd-tgl-asli\" tabindex=\"-1\" aria-hidden=\"true\"><button type=\"button\" class=\"rcd-tgl-tombol\" data-pilih=\"f-tgl-baris\" aria-label=\"Buka kalender\" tabindex=\"-1\"><svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><rect x=\"3\" y=\"4\" width=\"18\" height=\"18\" rx=\"2\"></rect><path d=\"M16 2v4M8 2v4M3 10h18\"></path></svg></button></div></div>\n        <div class=\"rcd-baris\"><label for=\"f-jam\">Jam</label><input type=\"time\" id=\"f-jam\"></div>\n      </div>\n      <div class=\"rcd-baris\"><label for=\"f-kegiatan\">Kegiatan</label><select id=\"f-kegiatan\">\n        <option value=\"Nonaktifkan Jadwal Praktik / Liburkan HFIS\">Nonaktifkan jadwal / liburkan HFIS</option>\n        <option value=\"Pengajuan HFIS\">Pengajuan HFIS</option>\n      </select></div>\n      <div class=\"rcd-baris\" id=\"rcd-baris-status\"><label for=\"f-status-baris\">Status</label><select id=\"f-status-baris\">\n        <option>Belum</option>\n        <option>Sudah</option>\n        <option>Dilewati</option>\n      </select></div>\n      <div class=\"rcd-baris\"><label for=\"f-keterangan\">Keterangan</label><textarea id=\"f-keterangan\" rows=\"2\"></textarea></div>\n      <div class=\"rcd-baris\"><label for=\"f-catatan\">Catatan Petugas</label><textarea id=\"f-catatan\" rows=\"2\"></textarea></div>\n    </div>\n    <div class=\"rcd-dialog-foot\">\n      <button type=\"button\" id=\"rcd-f-batal\" class=\"rcd-btn\">Batal</button>\n      <button type=\"button\" id=\"rcd-f-simpan\" class=\"rcd-btn rcd-btn-utama\">Simpan</button>\n    </div>\n  </div>\n</div>";

	frappe.pages["reminder-cuti-dokter"].on_page_load = function (wrapper) {
		var page = frappe.ui.make_app_page({
			parent: wrapper,
			title: __("Reminder Cuti Dokter dan HFIS"),
			single_column: true,
		});
		page.main.addClass("rcd-page-main");
		if (!document.getElementById("rcd-gaya-desk")) {
			var gaya = document.createElement("style");
			gaya.id = "rcd-gaya-desk";
			gaya.textContent = GAYA;
			document.head.appendChild(gaya);
		}
		page.main.html(MARKUP);
		// modal dipindah ke body: position:fixed tidak ikut transform container Desk
		["rcd-form-cuti", "rcd-periode", "rcd-form"].forEach(function (id) {
			var m = document.getElementById(id);
			if (m && m.parentNode !== document.body) { document.body.appendChild(m); }
		});
		wrapper.rcd = (function () {
	var hal = document.getElementById("rcd-hal");
	if (!hal) { return; }

	var data = null;
	var bolehEdit = true;
	var kunci = null;
	var dokterDaftar = [];
	var dokterId = "";
	var penggantiId = "";
	var sedangKirim = false;
	var periodeCuti = "";
	var opsiTarget = "";
	var opsiInput = null;
	var opsiIndex = -1;
	var dipilih = {};
	var bulkJalan = false;

	function dua(n) { return ("0" + n).slice(-2); }
	function hariIni() { var d = new Date(); return d.getFullYear() + "-" + dua(d.getMonth() + 1) + "-" + dua(d.getDate()); }
	function esc(t) {
		return String(t === null || t === undefined ? "" : t).replace(/[&<>"]/g, function (c) {
			return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c];
		});
	}
	function el(id) { return document.getElementById(id); }

	/* ---- kunci baris & pilihan massal ---- */
	function kunciPilih(k) { return k.nama_cuti + "|" + k.tanggal + "|" + k.kegiatan; }
	function barisBisaDipilih(k) { return bolehEdit && k.status === "Belum"; }
	function barisTampil() { return (data && data.daftar) || []; }
	function cariBaris(kunciBaris) {
		var daftar = barisTampil();
		for (var i = 0; i < daftar.length; i++) {
			if (kunciPilih(daftar[i]) === kunciBaris) { return daftar[i]; }
		}
		return null;
	}

	/* ---- isian tanggal: tampil hh/bb/tttt, nilai internal tetap YYYY-MM-DD ---- */
	function isoHariSah(nilai) {
		if (!/^\d{4}-\d{2}-\d{2}$/.test(String(nilai || ""))) { return ""; }
		var p = String(nilai).split("-");
		var d = new Date(Number(p[0]), Number(p[1]) - 1, Number(p[2]));
		if (d.getFullYear() !== Number(p[0]) || d.getMonth() !== Number(p[1]) - 1 || d.getDate() !== Number(p[2])) { return ""; }
		return nilai;
	}
	function tglKeTeks(nilai) {
		var sah = isoHariSah(nilai);
		if (!sah) { return ""; }
		var p = sah.split("-");
		return p[2] + "/" + p[1] + "/" + p[0];
	}
	function teksKeTgl(teks) {
		var angka = String(teks || "").replace(/[^0-9]/g, "");
		if (angka.length !== 8) { return ""; }
		return isoHariSah(angka.slice(4, 8) + "-" + angka.slice(2, 4) + "-" + angka.slice(0, 2));
	}
	function isiTanggal(id, nilai) {
		var teks = el(id);
		var asli = el("sel-" + id);
		var iso = isoHariSah(nilai) || "";
		if (teks) { teks.value = tglKeTeks(iso); }
		if (asli) { asli.value = ""; }
	}
	function bacaTanggal(id) {
		var teks = el(id);
		return teks ? (teksKeTgl(teks.value) || "") : "";
	}
	function nonaktifTanggal(id, mati) {
		var teks = el(id);
		var asli = el("sel-" + id);
		var kotaknya = teks ? teks.parentNode : null;
		if (teks) { teks.disabled = !!mati; }
		if (asli) { asli.disabled = !!mati; }
		if (kotaknya && kotaknya.classList) {
			if (mati) { kotaknya.classList.add("rcd-tgl-mati"); } else { kotaknya.classList.remove("rcd-tgl-mati"); }
		}
	}
	function pasangTanggal(id) {
		var teks = el(id);
		var asli = el("sel-" + id);
		if (!teks || !asli) { return; }
		teks.addEventListener("input", function () {
			var angka = String(teks.value || "").replace(/[^0-9]/g, "").slice(0, 8);
			var hasil = angka;
			if (angka.length > 4) { hasil = angka.slice(0, 2) + "/" + angka.slice(2, 4) + "/" + angka.slice(4); }
			else if (angka.length > 2) { hasil = angka.slice(0, 2) + "/" + angka.slice(2); }
			teks.value = hasil;
			asli.value = teksKeTgl(hasil) || "";
		});
		teks.addEventListener("blur", function () {
			var iso = teksKeTgl(teks.value);
			if (iso) { isiTanggal(id, iso); }
		});
		asli.addEventListener("change", function () {
			if (!asli.value) { return; }
			isiTanggal(id, asli.value);
			teks.dispatchEvent(new Event("change", { bubbles: true }));
		});
		var tombol = document.querySelector('[data-pilih="' + id + '"]');
		if (tombol) {
			tombol.addEventListener("click", function (ev) {
				ev.preventDefault();
				if (teks.disabled) { return; }
				asli.value = teksKeTgl(teks.value) || hariIni();
				try {
					if (typeof asli.showPicker === "function") { asli.showPicker(); return; }
				} catch (galat) { /* pemilih tidak tersedia, isi manual */ }
				teks.focus();
			});
		}
	}
	    var kembaliDiubah = false;
    var saranKembaliKunci = "";
    var saranKembaliTimer = null;

    function infoKembali(teks, peringatan) {
        var kotak = el("c-kembali-info");
        if (!kotak) { return; }
        kotak.textContent = teks;
        kotak.style.color = peringatan ? "var(--red-600)" : "";
    }

    function buatKolomKembali() {
        if (el("c-kembali")) { return; }
        var jangkar = el("c-pengganti-cari");
        while (jangkar && (!jangkar.classList || !jangkar.classList.contains("rcd-baris"))) {
            jangkar = jangkar.parentNode;
        }
        if (!jangkar) { return; }
        var badan = jangkar.parentNode;
        if (!badan) { return; }
        var baris = document.createElement("div");
        baris.className = "rcd-baris";
        baris.innerHTML = '<label for="c-kembali">Tanggal Praktik Kembali</label>' +
            '<div class="rcd-tgl-kotak">' +
            '<input type="text" id="c-kembali" inputmode="numeric" autocomplete="off" placeholder="hh/bb/tttt" maxlength="10">' +
            '<input type="date" id="sel-c-kembali" class="rcd-tgl-asli" tabindex="-1" aria-hidden="true">' +
            '<button type="button" class="rcd-tgl-tombol" data-pilih="c-kembali" aria-label="Buka kalender" tabindex="-1">' +
            '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' +
            '<rect x="3" y="4" width="18" height="18" rx="2"></rect><path d="M16 2v4M8 2v4M3 10h18"></path></svg></button></div>';
        var info = document.createElement("div");
        info.className = "rcd-help";
        info.id = "c-kembali-info";
        info.textContent = "Tanggal praktik kembali diisi otomatis setelah dokter dan tanggal cuti dipilih, boleh diubah. Pengajuan HFIS H-1 mengikuti tanggal ini.";
        badan.insertBefore(info, jangkar);
        badan.insertBefore(baris, info);
    }

    function saranKembali() {
        var dokter = dokterId;
        var sampaiCuti = bacaTanggal("c-sampai");
        if (!dokter) { infoKembali("Pilih dokter lebih dulu untuk menghitung tanggal praktik kembali."); return; }
        if (!sampaiCuti) { infoKembali("Isi tanggal selesai cuti untuk menghitung tanggal praktik kembali."); return; }
        var kunciSaran = dokter + "|" + sampaiCuti;
        if (kunciSaran === saranKembaliKunci) { return; }
        saranKembaliKunci = kunciSaran;
        infoKembali("Menghitung tanggal praktik kembali...");
        fetch("/api/method/reminder_cuti_saran_praktik_kembali?dokter=" + encodeURIComponent(dokter) + "&cuti_sampai=" + encodeURIComponent(sampaiCuti), { credentials: "same-origin" })
            .then(function (r) { return r.json(); })
            .then(function (h) {
                var m = (h && h.message) || {};
                if (!m.ok) {
                    infoKembali(m.pesan || "Tanggal praktik kembali tidak bisa dihitung otomatis, isi manual.", true);
                    return;
                }
                if (!kembaliDiubah || !bacaTanggal("c-kembali")) {
                    isiTanggal("c-kembali", m.praktik_kembali);
                    kembaliDiubah = false;
                }
                var teks = "Praktik kembali: " + m.praktik_kembali_teks + ". Pengajuan HFIS H-1: " + m.h_min_1_teks;
                if (m.catatan) { teks = teks + " (" + m.catatan + ")"; }
                infoKembali(teks);
            })
            .catch(function () { infoKembali("Tanggal praktik kembali tidak bisa dihitung otomatis, isi manual.", true); });
    }

    function jadwalkanSaranKembali() {
        if (saranKembaliTimer) { clearTimeout(saranKembaliTimer); }
        saranKembaliTimer = setTimeout(function () { saranKembali(); }, 350);
    }

    buatKolomKembali();
    var daftarTanggal = ["f-tanggal", "c-mulai", "c-sampai", "p-mulai", "p-sampai", "f-tgl-baris"];
    if (el("c-kembali")) { daftarTanggal.push("c-kembali"); }
    daftarTanggal.forEach(pasangTanggal);
    if (el("c-kembali")) { el("c-kembali").addEventListener("input", function () { kembaliDiubah = true; }); }
    if (el("c-mulai")) { el("c-mulai").addEventListener("change", jadwalkanSaranKembali); }
    if (el("c-sampai")) { el("c-sampai").addEventListener("change", jadwalkanSaranKembali); }


	isiTanggal("f-tanggal", hariIni());

	function geserTanggal(selisih) {
		if (el("f-cuti") && el("f-cuti").value) { return; }
		var nilai = bacaTanggal("f-tanggal") || hariIni();
		var p = nilai.split("-");
		var d = new Date(Number(p[0]), Number(p[1]) - 1, Number(p[2]));
		d.setDate(d.getDate() + selisih);
		isiTanggal("f-tanggal", d.getFullYear() + "-" + dua(d.getMonth() + 1) + "-" + dua(d.getDate()));
		muat();
	}

	function hapusFilter(kode) {
		if (kode === "semua") { bersihkanFilter(); return; }
		if (kode === "cuti") {
			el("f-cuti").value = "";
			sinkronCari("cuti");
		} else if (kode === "dokter") {
			el("f-dokter").value = "";
			el("f-cuti").value = "";
			sinkronCari("dokter");
			sinkronCari("cuti");
		} else if (kode === "status") {
			el("f-status").value = "Belum";
		} else if (kode === "hfis") {
			el("f-aktifkan").checked = false;
		} else if (kode === "terlewat") {
			el("f-terlewat").checked = false;
		}
		muat();
	}

	function bersihkanFilter() {
		el("f-status").value = "Belum";
		el("f-dokter").value = "";
		el("f-cuti").value = "";
		el("f-aktifkan").checked = false;
		el("f-terlewat").checked = false;
		isiTanggal("f-tanggal", hariIni());
		sinkronCari("dokter");
		sinkronCari("cuti");
		muat();
	}

	el("rcd-hari-lalu").onclick = function (ev) { ev.preventDefault(); geserTanggal(-1); };
	el("rcd-hari-depan").onclick = function (ev) { ev.preventDefault(); geserTanggal(1); };
	el("rcd-hari-ini").onclick = function (ev) { ev.preventDefault(); isiTanggal("f-tanggal", hariIni()); muat(); };
	el("rcd-muat").onclick = function (ev) { ev.preventDefault(); muat(); };
	el("rcd-bersih").onclick = function (ev) { ev.preventDefault(); bersihkanFilter(); };
	el("f-tanggal").onchange = function () { muat(); };
	el("f-status").onchange = function () { muat(); };
	el("f-dokter").onchange = function () {
		el("f-cuti").value = "";
		muat();
	};
	el("f-cuti").onchange = function () {
		if (!el("f-cuti").value) { muat(); return; }
		el("f-status").value = "Semua";
		muat();
	};
	el("f-aktifkan").onchange = function () { muat(); };
	el("f-terlewat").onchange = function () { muat(); };
	el("rcd-tambah-buka").onclick = function (ev) { ev.preventDefault(); bukaCuti(); };

	/* ---- pilihan baris & aksi massal ---- */
	el("rcd-pilih-semua").onchange = function () { pilihSemua(this.checked); };
	el("rcd-pilih-bersih").onclick = function (ev) { ev.preventDefault(); dipilih = {}; gambarBaris(); perbaruiPilihan(); };
	el("rcd-pilih-tandai").onclick = function (ev) { ev.preventDefault(); tandaiTerpilih(); };
	el("rcd-tbody").addEventListener("change", function (ev) {
		var t = ev.target;
		if (!t || !t.classList || !t.classList.contains("rcd-pilih-baris")) { return; }
		var kk = t.getAttribute("data-kunci");
		if (!kk) { return; }
		if (t.checked) {
			var d = cariBaris(kk);
			if (d) { dipilih[kk] = { nama_cuti: d.nama_cuti, tanggal: d.tanggal, kegiatan: d.kegiatan }; }
		} else {
			delete dipilih[kk];
		}
		var tr = t.closest ? t.closest("tr") : null;
		if (tr) { tr.classList[t.checked ? "add" : "remove"]("rcd-baris-dipilih"); }
		perbaruiPilihan();
	});

	document.addEventListener("keydown", function (ev) {
		var t = ev.target;
		var diInput = t && (t.tagName === "INPUT" || t.tagName === "SELECT" || t.tagName === "TEXTAREA");
		if (ev.key === "Escape") { tutupUbah(); tutupCuti(); tutupPeriode(); tutupMenu(); tutupOpsi(); tutupCari(); }
		if (diInput || ev.altKey || ev.ctrlKey || ev.metaKey) { return; }
		if (ev.key === "ArrowLeft") { ev.preventDefault(); geserTanggal(-1); }
		if (ev.key === "ArrowRight") { ev.preventDefault(); geserTanggal(1); }
	});

	window.addEventListener("scroll", function () { tutupMenu(); posisiOpsi(); posisiCari(); }, true);
	window.addEventListener("resize", function () { tutupMenu(); posisiOpsi(); posisiCari(); });

	// ===== rekap pengembalian jam praktik ke jadwal reguler (H+1) =====
	var rekapData = null;
	var rekapSibuk = false;

	function pasangRekap() {
		var hal = document.getElementById("rcd-hal");
		if (!hal || document.getElementById("rcd-rekap")) { return; }
		var kotak = document.createElement("div");
		kotak.id = "rcd-rekap";
		kotak.innerHTML =
			'<div style="display:flex;align-items:center;gap:8px;margin-top:20px;border-bottom:1px solid #eceef0;padding-bottom:6px">' +
			'<div class="rcd-section" style="margin:0;border:0;padding:0">Rekap pengembalian jam praktik (H+1)</div>' +
			'<button type="button" id="rcd-rekap-tambah" class="rcd-btn rcd-btn-utama" style="margin-left:auto">+ Tambah perubahan jam</button>' +
			'</div>' +
			'<div class="rcd-help" style="margin:-8px 0 8px">Perubahan jam praktik di luar jam reguler wajib dikembalikan ke jam reguler pada H+1. <span id="rcd-rekap-info"></span></div>' +
			'<div class="rcd-kartu"><table class="rcd-tabel"><thead><tr>' +
			'<th>Tanggal Kembali</th><th>Jam Reguler H+1</th><th>Dokter</th>' +
			'<th>Jam Khusus (di luar reguler)</th><th>Dari Tanggal</th><th>Status</th>' +
			'<th style="text-align:right">Aksi</th>' +
			'</tr></thead><tbody id="rcd-rekap-tbody">' +
			'<tr><td colspan="7" class="rcd-kosong-besar">Memuat rekap&hellip;</td></tr>' +
			"</tbody></table></div>";
		hal.appendChild(kotak);
	}

	function muatRekap() {
		pasangRekap();
		var tb = el("rcd-rekap-tbody");
		if (!tb) { return; }
		fetch("/api/method/rekap_pengembalian_jam", { credentials: "same-origin" })
			.then(function (r) { return r.json(); })
			.then(function (hasil) {
				if (!hasil || !hasil.message) {
					tb.innerHTML = '<tr><td colspan="7" class="rcd-kosong-besar">Rekap tidak dapat dimuat. Pastikan Anda punya akses ke Perubahan Jam Praktik.</td></tr>';
					return;
				}
				rekapData = hasil.message;
				gambarRekap();
			})
			.catch(function () {
				tb.innerHTML = '<tr><td colspan="7" class="rcd-kosong-besar">Gagal memuat rekap.</td></tr>';
			});
	}

	function pilRekap(b) {
		if (b.sudah) { return '<span class="rcd-pil rcd-pil-sudah">Sudah</span>'; }
		if (b.terlambat) { return '<span class="rcd-pil rcd-pil-telat">Terlambat</span>'; }
		return '<span class="rcd-pil rcd-pil-belum">Belum</span>';
	}

	function gambarRekap() {
		var tb = el("rcd-rekap-tbody");
		if (!tb || !rekapData) { return; }
		var info = el("rcd-rekap-info");
		var jb = rekapData.jumlah_belum || 0;
		var jt = rekapData.jumlah_terlambat || 0;
		if (info) {
			info.innerHTML = jb
				? ("<b>" + jb + "</b> belum dikembalikan" + (jt ? ", <b>" + jt + "</b> terlambat" : ""))
				: "Semua sudah dikembalikan.";
		}
		var baris = rekapData.baris || [];
		if (!baris.length) {
			tb.innerHTML = '<tr><td colspan="7" class="rcd-kosong-besar">Tidak ada jam praktik yang perlu dikembalikan.</td></tr>';
			return;
		}
		var h = "";
		baris.forEach(function (b) {
			h += "<tr>";
			h += '<td class="rcd-tgl" data-label="Tanggal kembali">' + esc(b.hari_kembali) + ", " + esc(b.kembali_teks) + "</td>";
			h += '<td data-label="Jam reguler H+1">' + esc(b.jam_reguler_kembali) + "</td>";
			h += '<td class="rcd-nama" data-label="Dokter">' + esc(b.nama_dokter) + '<div class="rcd-meta">' + esc(b.unit) + "</div></td>";
			h += '<td data-label="Jam khusus">' + esc(b.jam_khusus) + '<div class="rcd-meta">Reguler: ' + esc(b.jam_reguler) + "</div></td>";
			h += '<td data-label="Dari tanggal">' + esc(b.hari) + ", " + esc(b.tanggal_teks) + "</td>";
			h += '<td data-label="Status">' + pilRekap(b) + "</td>";
			h += '<td class="rcd-aksi-sel" data-label="Aksi"><div class="rcd-aksi-baris">';
			if (!b.sudah) {
				h += '<button type="button" class="rcd-btn-mini rcd-btn-mini-ok" data-rekap-sudah="' + esc(b.name) + '">Tandai sudah</button>';
			}
			h += '<a class="rcd-buka" href="/app/perubahan-jam-praktik/' + encodeURIComponent(b.name) + '" target="_blank" rel="noopener">Buka</a>';
			h += "</div></td></tr>";
		});
		tb.innerHTML = h;
		var tombol = tb.querySelectorAll("[data-rekap-sudah]");
		for (var i = 0; i < tombol.length; i++) {
			tombol[i].onclick = function () { tandaiRekap(this.getAttribute("data-rekap-sudah"), this); };
		}
	}

	function tandaiRekap(nama, tombol) {
		if (!nama || rekapSibuk) { return; }
		rekapSibuk = true;
		if (tombol) { tombol.disabled = true; }
		post("tandai_kembali_jam", { name: nama, sudah: 1 })
			.then(function (h) {
				rekapSibuk = false;
				if (h && h.exc) {
					if (tombol) { tombol.disabled = false; }
					toast(pesanGalat(h) || "Gagal menandai");
					return;
				}
				toast("Ditandai sudah dikembalikan");
				muatRekap();
			})
			.catch(function () {
				rekapSibuk = false;
				if (tombol) { tombol.disabled = false; }
				toast("Gagal menandai");
			});
	}

	function muat() {
		muatRekap();
		var pilihCuti = el("f-cuti").value;
		var q = "/api/method/reminder_cuti_daftar?tanggal=" + encodeURIComponent(bacaTanggal("f-tanggal") || hariIni()) +
			"&status_kegiatan=" + encodeURIComponent(el("f-status").value) +
			"&dokter=" + encodeURIComponent(el("f-dokter").value) +
			"&nama_cuti=" + encodeURIComponent(pilihCuti === "__SEMUA__" ? "" : pilihCuti) +
			"&semua_tanggal=" + (pilihCuti === "__SEMUA__" ? 1 : 0) +
			"&terlewat=" + (el("f-terlewat").checked ? 1 : 0) +
			"&aktifkan_hfis=" + (el("f-aktifkan").checked ? 1 : 0);
		hal.classList[pilihCuti ? "add" : "remove"]("rcd-mode-cuti");
		el("f-tanggal").disabled = !!pilihCuti;
		el("f-terlewat").disabled = !!pilihCuti;
		hal.classList.add("rcd-memuat");
		fetch(q, { credentials: "same-origin" })
			.then(function (r) { return r.json(); })
			.then(function (hasil) {
				hal.classList.remove("rcd-memuat");
				if (!hasil || !hasil.message) {
					el("rcd-tbody").innerHTML = '<tr><td colspan="8" class="rcd-kosong-besar">Data tidak dapat dimuat. Pastikan Anda sudah login dan punya akses ke Cuti Dokter.</td></tr>';
					return;
				}
				data = hasil.message;
				bolehEdit = !!data.boleh_edit;
				if ((data.daftar_pegawai_dokter || []).length) { dokterDaftar = data.daftar_pegawai_dokter; }
				isiDokterFilter();
				isiCutiFilter();
				pangkasPilihan();
				gambar();
				if (!dokterDaftar.length) { muatDokter(); }
			})
			.catch(function () {
				hal.classList.remove("rcd-memuat");
				el("rcd-tbody").innerHTML = '<tr><td colspan="8" class="rcd-kosong-besar">Gagal memuat data.</td></tr>';
			});
	}

	function isiDokterFilter() {
		var pilih = el("f-dokter");
		var nilai = pilih.value;
		var h = '<option value="">Semua dokter</option>';
		(data.daftar_dokter || []).forEach(function (d) {
			h += '<option value="' + esc(d.dokter) + '">' + esc(d.nama_dokter) + "</option>";
		});
		pilih.innerHTML = h;
		pilih.value = nilai || "";
		sinkronCari("dokter");
	}

	function isiCutiFilter() {
		var pilih = el("f-cuti");
		if (!pilih) { return; }
		var nilai = pilih.value;
		var dokter = el("f-dokter").value;
		var h = '<option value="">Per tanggal</option>';
		if (dokter) {
			h += '<option value="__SEMUA__">Semua cuti dokter ini</option>';
			(data.daftar_cuti || []).forEach(function (c) {
				h += '<option value="' + esc(c.nama_cuti) + '" data-kode="' + esc(c.nama_cuti) + '">' +
					esc((c.periode || c.nama_cuti).replace(" s/d ", "\u2013")) + "</option>";
			});
		}
		pilih.innerHTML = h;
		pilih.disabled = !dokter;
		pilih.value = nilai || "";
		sinkronCari("cuti");
	}

		/* ===== filter Dokter & Cuti: bisa diketik (combobox pencarian) ===== */
		var cariTarget = "";
		var cariInput = null;
		var cariIndex = -1;

		function inputCari(target) { return el(target === "dokter" ? "f-dokter-cari" : "f-cuti-cari"); }
		function selectCari(target) { return el(target === "dokter" ? "f-dokter" : "f-cuti"); }

		function labelTerpilih(target) {
			var pilih = selectCari(target);
			if (!pilih || pilih.selectedIndex < 0) { return ""; }
			return String(pilih.options[pilih.selectedIndex].text || "");
		}

		function sinkronCari(target) {
			var inp = inputCari(target);
			var pilih = selectCari(target);
			if (!inp || !pilih) { return; }
			inp.value = pilih.value ? labelTerpilih(target) : "";
			inp.disabled = !!pilih.disabled;
		}

		function posisiCari() {
			var panel = document.getElementById("rcd-cari-melayang");
			if (!panel || !cariInput) { return; }
			var r = cariInput.getBoundingClientRect();
			var tinggi = panel.offsetHeight;
			panel.style.left = r.left + "px";
			panel.style.width = Math.max(r.width, 230) + "px";
			var atas = r.bottom + 2;
			if (atas + tinggi > window.innerHeight - 8) { atas = Math.max(8, r.top - tinggi - 2); }
			panel.style.top = atas + "px";
		}

		function tutupCari() {
			var p = document.getElementById("rcd-cari-melayang");
			if (p && p.parentNode) { p.parentNode.removeChild(p); }
			if (cariInput) { cariInput.setAttribute("aria-expanded", "false"); }
			cariTarget = "";
			cariInput = null;
			cariIndex = -1;
		}

		function bukaCari(target, paksa) {
			var inp = inputCari(target);
			var pilih = selectCari(target);
			if (!inp || !pilih || inp.disabled) { return; }
			if (!paksa && cariInput === inp && document.getElementById("rcd-cari-melayang")) { return; }

			var q = String(inp.value || "");
			if (q === labelTerpilih(target)) { q = ""; }
			q = q.toLowerCase().trim();

			var daftar = [];
			for (var i = 0; i < pilih.options.length; i++) {
				var o = pilih.options[i];
				var teks = String(o.text || "");
				var kode = String(o.getAttribute("data-kode") || "");
				var cari = (teks + " " + kode + " " + String(o.value || "")).toLowerCase();
				if (!q || cari.indexOf(q) >= 0) { daftar.push({ nilai: o.value, teks: teks, kode: kode }); }
				if (daftar.length >= 80) { break; }
			}

			tutupCari();
			var panel = document.createElement("div");
			panel.id = "rcd-cari-melayang";
			panel.className = "rcd-opsi-melayang";
			panel.setAttribute("role", "listbox");
			if (!daftar.length) {
				panel.innerHTML = '<div class="rcd-opsi-kosong">Tidak ada pilihan yang cocok dengan "' + esc(inp.value) + '"</div>';
			} else {
				var h = "";
				for (var j = 0; j < daftar.length; j++) {
					var isi = "<strong>" + esc(daftar[j].teks) + "</strong>" +
						(daftar[j].kode ? '<br><span class="rcd-opsi-kode">' + esc(daftar[j].kode) + "</span>" : "");
					h += '<div role="option" class="rcd-opsi-item" aria-selected="false" data-nilai="' + esc(daftar[j].nilai) + '"><p title="' + esc(daftar[j].teks) + '">' + isi + "</p></div>";
				}
				panel.innerHTML = h;
			}
			document.body.appendChild(panel);

			cariTarget = target;
			cariInput = inp;
			cariIndex = -1;
			inp.setAttribute("aria-expanded", "true");
			posisiCari();

			panel.onmousedown = function (ev) { ev.preventDefault(); };
			panel.onclick = function (ev) {
				var t = ev.target;
				while (t && t !== panel && t.getAttribute("data-nilai") === null) { t = t.parentNode; }
				if (!t || t === panel) { return; }
				pilihCari(t.getAttribute("data-nilai"));
			};
		}

		function pilihCari(nilai) {
			var target = cariTarget;
			var pilih = selectCari(target);
			tutupCari();
			if (!pilih) { return; }
			pilih.value = nilai;
			sinkronCari(target);
			if (typeof pilih.onchange === "function") { pilih.onchange.call(pilih); }
		}

		function sorotCari(arah) {
			var panel = document.getElementById("rcd-cari-melayang");
			if (!panel) { return; }
			var items = panel.querySelectorAll(".rcd-opsi-item");
			if (!items.length) { return; }
			if (cariIndex >= 0 && items[cariIndex]) {
				items[cariIndex].classList.remove("rcd-sorot");
				items[cariIndex].setAttribute("aria-selected", "false");
			}
			cariIndex = cariIndex + arah;
			if (cariIndex < 0) { cariIndex = items.length - 1; }
			if (cariIndex >= items.length) { cariIndex = 0; }
			items[cariIndex].classList.add("rcd-sorot");
			items[cariIndex].setAttribute("aria-selected", "true");
			if (items[cariIndex].scrollIntoView) { items[cariIndex].scrollIntoView({ block: "nearest" }); }
		}

		function pasangCari(target) {
			var inp = inputCari(target);
			if (!inp) { return; }
			inp.onfocus = function () { bukaCari(target); if (inp.select) { inp.select(); } };
			inp.onclick = function () { bukaCari(target); };
			inp.oninput = function () { bukaCari(target, true); };
			inp.onkeydown = function (ev) {
				if (ev.key === "ArrowDown") {
					ev.preventDefault();
					if (document.getElementById("rcd-cari-melayang")) { sorotCari(1); } else { bukaCari(target); }
				} else if (ev.key === "ArrowUp") { ev.preventDefault(); sorotCari(-1); }
				else if (ev.key === "Enter") {
					ev.preventDefault();
					var panel = document.getElementById("rcd-cari-melayang");
					if (!panel) { return; }
					var aktif = panel.querySelector(".rcd-opsi-item.rcd-sorot") || panel.querySelector(".rcd-opsi-item");
					if (aktif) { pilihCari(aktif.getAttribute("data-nilai")); }
				} else if (ev.key === "Escape") {
					ev.stopPropagation();
					tutupCari();
					sinkronCari(target);
				}
			};
			inp.onblur = function () {
				setTimeout(function () {
					if (cariInput === inp) { tutupCari(); }
					sinkronCari(target);
				}, 120);
			};
		}

		pasangCari("dokter");
		pasangCari("cuti");

		document.addEventListener("click", function (ev) {
			var t = ev.target;
			if (!t || t === cariInput) { return; }
			var panel = document.getElementById("rcd-cari-melayang");
			if (panel && panel.contains(t)) { return; }
			if (cariInput) {
				tutupCari();
				sinkronCari("dokter");
				sinkronCari("cuti");
			}
		});

	function muatDokter() {
		fetch("/api/method/reminder_cuti_daftar_dokter", { credentials: "same-origin" })
			.then(function (r) { return r.json(); })
			.then(function (hasil) {
				var daftar = (hasil && hasil.message && hasil.message.dokter) || [];
				if (!daftar.length) { pakaiDokterCadangan(); return; }
				dokterDaftar = daftar;
			})
			.catch(function () { pakaiDokterCadangan(); });
	}

	function pakaiDokterCadangan() {
		if (dokterDaftar.length) { return; }
		var daftar = (data && data.daftar_dokter) || [];
		if (daftar.length) { dokterDaftar = daftar; }
	}

	function saringDokter(kata) {
		var q = String(kata || "").toLowerCase().trim();
		var hasil = [];
		for (var i = 0; i < dokterDaftar.length; i++) {
			var d = dokterDaftar[i];
			var nama = String(d.nama_dokter || "").toLowerCase();
			var kode = String(d.dokter || "").toLowerCase();
			if (!q || nama.indexOf(q) >= 0 || kode.indexOf(q) >= 0) { hasil.push(d); }
			if (hasil.length >= 40) { break; }
		}
		return hasil;
	}

	function posisiOpsi() {
		var panel = document.getElementById("rcd-opsi-melayang");
		if (!panel || !opsiInput) { return; }
		var r = opsiInput.getBoundingClientRect();
		var tinggi = panel.offsetHeight;
		panel.style.left = r.left + "px";
		panel.style.width = Math.max(r.width, 250) + "px";
		var atas = r.bottom + 2;
		if (atas + tinggi > window.innerHeight - 8) { atas = Math.max(8, r.top - tinggi - 2); }
		panel.style.top = atas + "px";
	}

	function tutupOpsi() {
		var p = document.getElementById("rcd-opsi-melayang");
		if (p && p.parentNode) { p.parentNode.removeChild(p); }
		opsiTarget = "";
		opsiInput = null;
		opsiIndex = -1;
	}

	function bukaOpsi(target) {
		var input = el(target === "dokter" ? "c-dokter-cari" : "c-pengganti-cari");
		if (!input) { return; }

		if (!dokterDaftar.length) {
			tutupOpsi();
			var kosong = document.createElement("div");
			kosong.id = "rcd-opsi-melayang";
			kosong.className = "rcd-opsi-melayang";
			kosong.innerHTML = '<div class="rcd-opsi-kosong">Daftar dokter belum termuat. Klik "Muat ulang" di halaman lalu buka lagi form ini.</div>';
			document.body.appendChild(kosong);
			opsiTarget = target;
			opsiInput = input;
			posisiOpsi();
			muat();
			return;
		}

		var daftar = saringDokter(input.value);
		tutupOpsi();

		var panel = document.createElement("div");
		panel.id = "rcd-opsi-melayang";
		panel.className = "rcd-opsi-melayang";
		panel.setAttribute("role", "listbox");
		if (!daftar.length) {
			panel.innerHTML = '<div class="rcd-opsi-kosong">Tidak ada dokter yang cocok dengan "' + esc(input.value) + '"</div>';
		} else {
			var h = "";
			for (var i = 0; i < daftar.length; i++) {
				var nama = esc(daftar[i].nama_dokter);
				var kode = esc(daftar[i].dokter);
				h += '<div role="option" class="rcd-opsi-item" aria-selected="false" data-id="' + kode + '" data-nama="' + nama + '">' +
					'<p title="' + nama + '"><strong>' + nama + '</strong><br><span class="rcd-opsi-kode">' + kode + "</span></p></div>";
			}
			panel.innerHTML = h;
		}
		document.body.appendChild(panel);

		opsiTarget = target;
		opsiInput = input;
		opsiIndex = -1;
		posisiOpsi();

		panel.onclick = function (ev) {
			var t = ev.target;
			while (t && t !== panel && !t.getAttribute("data-id")) { t = t.parentNode; }
			if (!t || t === panel) { return; }
			var id = t.getAttribute("data-id");
			var nama = t.getAttribute("data-nama");
			if (opsiTarget === "dokter") { dokterId = id; el("c-dokter-cari").value = nama; saranKembaliKunci = ""; jadwalkanSaranKembali(); }
			else { penggantiId = id; el("c-pengganti-cari").value = nama; }
			tutupOpsi();
		};
	}

	function sorotOpsi(arah) {
		var panel = document.getElementById("rcd-opsi-melayang");
		if (!panel) { return; }
		var items = panel.querySelectorAll(".rcd-opsi-item");
		if (!items.length) { return; }
		if (opsiIndex >= 0 && items[opsiIndex]) {
			items[opsiIndex].classList.remove("rcd-sorot");
			items[opsiIndex].setAttribute("aria-selected", "false");
		}
		opsiIndex = opsiIndex + arah;
		if (opsiIndex < 0) { opsiIndex = items.length - 1; }
		if (opsiIndex >= items.length) { opsiIndex = 0; }
		var aktif = items[opsiIndex];
		aktif.classList.add("rcd-sorot");
		aktif.setAttribute("aria-selected", "true");
		if (aktif.scrollIntoView) { aktif.scrollIntoView({ block: "nearest" }); }
	}

	function pilihTeratas() {
		var panel = document.getElementById("rcd-opsi-melayang");
		if (!panel) { return; }
		var aktif = panel.querySelector(".rcd-opsi-item.rcd-sorot");
		if (aktif) { aktif.click(); return; }
		var pertama = panel.querySelector(".rcd-opsi-item");
		if (pertama) { pertama.click(); }
	}

	el("c-dokter-cari").onfocus = function () { bukaOpsi("dokter"); };
	el("c-dokter-cari").onclick = function () { bukaOpsi("dokter"); };
	el("c-dokter-cari").oninput = function () { dokterId = ""; bukaOpsi("dokter"); };
	el("c-pengganti-cari").onfocus = function () { bukaOpsi("pengganti"); };
	el("c-pengganti-cari").onclick = function () { bukaOpsi("pengganti"); };
	el("c-pengganti-cari").oninput = function () { penggantiId = ""; bukaOpsi("pengganti"); };

	if (el("c-dokter-ambilan")) {
		el("c-dokter-ambilan").onmousedown = function (ev) { ev.preventDefault(); el("c-dokter-cari").focus(); bukaOpsi("dokter"); };
	}
	if (el("c-pengganti-ambilan")) {
		el("c-pengganti-ambilan").onmousedown = function (ev) { ev.preventDefault(); el("c-pengganti-cari").focus(); bukaOpsi("pengganti"); };
	}

	el("c-dokter-cari").onkeydown = function (ev) {
		if (ev.key === "ArrowDown") { ev.preventDefault(); sorotOpsi(1); }
		else if (ev.key === "ArrowUp") { ev.preventDefault(); sorotOpsi(-1); }
		else if (ev.key === "Enter") { ev.preventDefault(); pilihTeratas(); }
	};
	el("c-pengganti-cari").onkeydown = function (ev) {
		if (ev.key === "ArrowDown") { ev.preventDefault(); sorotOpsi(1); }
		else if (ev.key === "ArrowUp") { ev.preventDefault(); sorotOpsi(-1); }
		else if (ev.key === "Enter") { ev.preventDefault(); pilihTeratas(); }
	};

	var pemicuMenu = null;

	function tutupMenu() {
		var m = document.getElementById("rcd-menu-melayang");
		if (m && m.parentNode) { m.parentNode.removeChild(m); }
		if (pemicuMenu) { pemicuMenu.setAttribute("aria-expanded", "false"); pemicuMenu = null; }
	}

	function bukaMenu(tombol) {
		tutupMenu();
		var rr = {
			nama_cuti: tombol.getAttribute("data-nama"),
			tanggal: tombol.getAttribute("data-tanggal"),
			kegiatan: tombol.getAttribute("data-kegiatan"),
			manual: tombol.getAttribute("data-manual") === "1",
			status: tombol.getAttribute("data-status"),
			jam: tombol.getAttribute("data-jam"),
			dokter: tombol.getAttribute("data-dokter") || "",
			periode: tombol.getAttribute("data-periode") || "",
			cuti_mulai: tombol.getAttribute("data-cuti-mulai") || "",
			cuti_sampai: tombol.getAttribute("data-cuti-sampai") || "",
			keterangan: tombol.getAttribute("data-keterangan") || "",
			catatan: tombol.getAttribute("data-catatan") || "",
		};
		var a = attr(rr);
		var isi = "";
		isi += "<button type=\"button\"" + a + ' data-aksi="ubah">Ubah status / catatan\u2026</button>';
		isi += "<button type=\"button\"" + a + ' data-aksi="periode">Ubah periode seluruh cuti\u2026</button>';
		if (rr.manual) { isi += "<button type=\"button\"" + a + ' data-aksi="hapus">Hapus baris ini</button>'; }
		isi += '<button type="button" class="rcd-menu-hapus' + (rr.manual ? "" : " rcd-menu-pisah") + '"' + a +
			' data-aksi="hapus-cuti">Hapus cuti\u2026</button>';

		var menu = document.createElement("div");
		menu.id = "rcd-menu-melayang";
		menu.className = "rcd-menu-melayang";
		menu.innerHTML = isi;
		document.body.appendChild(menu);

		var r = tombol.getBoundingClientRect();
		var lebar = menu.offsetWidth;
		var tinggi = menu.offsetHeight;
		var kiri = Math.max(8, r.right - lebar);
		var atas = r.bottom + 4;
		if (atas + tinggi > window.innerHeight - 8) { atas = Math.max(8, r.top - tinggi - 4); }
		menu.style.left = kiri + "px";
		menu.style.top = atas + "px";

		tombol.setAttribute("aria-expanded", "true");
		pemicuMenu = tombol;
		var pertama = menu.querySelector("button");
		if (pertama) { pertama.focus(); }
		menu.addEventListener("keydown", function (ev) {
			if (ev.key !== "ArrowDown" && ev.key !== "ArrowUp") { return; }
			var btns = menu.querySelectorAll("button");
			var idx = Array.prototype.indexOf.call(btns, document.activeElement);
			ev.preventDefault();
			if (ev.key === "ArrowDown") { (btns[idx + 1] || btns[0]).focus(); }
			else { (btns[idx - 1] || btns[btns.length - 1]).focus(); }
		});
	}

	function pil(k) {
		if (k.status === "Sudah") { return '<span class="rcd-pil rcd-pil-sudah">Sudah</span>'; }
		if (k.status === "Dilewati") { return '<span class="rcd-pil rcd-pil-dilewati">Dilewati</span>'; }
		if (k.terlambat) { return '<span class="rcd-pil rcd-pil-telat">Terlambat</span>'; }
		return '<span class="rcd-pil rcd-pil-belum">Belum</span>';
	}

	function attr(k) {
		return ' data-nama="' + esc(k.nama_cuti) + '" data-tanggal="' + esc(k.tanggal) + '" data-kegiatan="' + esc(k.kegiatan) +
			'" data-manual="' + (k.manual ? 1 : 0) + '" data-status="' + esc(k.status) + '" data-jam="' + esc(k.jam) +
			'" data-dokter="' + esc(k.nama_dokter) + '" data-periode="' + esc(k.periode) +
			'" data-cuti-mulai="' + esc(k.cuti_mulai) + '" data-cuti-sampai="' + esc(k.cuti_sampai) +
			'" data-keterangan="' + esc(k.keterangan) + '" data-catatan="' + esc(k.catatan) + '"';
	}

	function konfirmasi(pesanHtml, labelYa, saatYa, bukanBahaya) {
		if (window.frappe && frappe.confirm) {
			var d = frappe.confirm(pesanHtml, saatYa, null, labelYa, "Batal");
			if (!bukanBahaya) {
				try { d.get_primary_btn().removeClass("btn-primary").addClass("btn-danger"); } catch (e) { /* dialog versi lain */ }
			}
			return d;
		}
		if (window.confirm(String(pesanHtml).replace(/<[^>]+>/g, ""))) { saatYa(); }
	}

	function tandaiStatus(tombol, k, statusBaru, pesanSukses) {
		var baris = tombol.closest ? tombol.closest("tr") : null;
		if (baris) {
			var semua = baris.querySelectorAll(".rcd-aksi-baris button");
			for (var i = 0; i < semua.length; i++) {
				semua[i].disabled = true;
				semua[i].setAttribute("title", "Menyimpan\u2026");
			}
		}
		var balik = (statusBaru === "Sudah") ? "Belum" : "Sudah";
		kirim("reminder_cuti_ubah_baris", {
			nama_cuti: k.nama_cuti, tanggal: k.tanggal, kegiatan: k.kegiatan, status: statusBaru,
		}, pesanSukses, null, {
			metode: "reminder_cuti_ubah_baris",
			isi: { nama_cuti: k.nama_cuti, tanggal: k.tanggal, kegiatan: k.kegiatan, status: balik },
			pesan: (balik === "Sudah") ? "Ditandai sudah" : "Dikembalikan ke Belum",
		});
	}

	function aksiHtml(k) {
		if (!bolehEdit) { return '<span class="rcd-redup">\u2014</span>'; }
		var a = attr(k);
		var judulBaris = esc(k.tanggal_teks + " \u00b7 " + k.nama_dokter);
		var h = '<div class="rcd-aksi-baris">';
		if (k.status === "Belum") {
			h += '<button type="button" class="rcd-btn-mini rcd-btn-mini-ok"' + a +
				' data-aksi="sudah" title="Tandai baris ini sudah dikerjakan">Tandai sudah</button>';
		} else {
			h += '<button type="button" class="rcd-btn-mini"' + a +
				' data-aksi="batal" title="Kembalikan status baris ini ke Belum">Buka lagi</button>';
		}
		h += '<button type="button" class="rcd-btn-mini" data-menu="1"' + a +
			' title="Aksi lain" aria-label="Aksi lain: ' + judulBaris +
			'" aria-haspopup="true" aria-expanded="false">&hellip;</button>';
		h += "</div>";
		return h;
	}

	function barisHtml(k) {
		var kelas = [];
		if (k.keg_kode === "buka") { kelas.push("rcd-baris-hfis"); }
		var kunciBaris = kunciPilih(k);
		var terpilih = !!dipilih[kunciBaris];
		if (terpilih) { kelas.push("rcd-baris-dipilih"); }
		var h = "<tr" + (kelas.length ? ' class="' + kelas.join(" ") + '"' : "") + ">";

		var bisaPilih = barisBisaDipilih(k);
		h += '<td class="rcd-pilih-sel" data-label="Pilih">';
		if (!bolehEdit) {
			h += '<span class="rcd-redup">\u2014</span>';
		} else if (bisaPilih) {
			h += '<input type="checkbox" class="rcd-pilih-baris" data-kunci="' + esc(kunciBaris) + '"' + (terpilih ? " checked" : "") +
				' aria-label="Pilih baris ' + esc(k.tanggal_teks + " " + k.nama_dokter) + '">';
		} else {
			h += '<input type="checkbox" disabled title="Hanya baris Belum yang bisa ditandai lewat aksi massal" aria-label="Baris ini tidak bisa dipilih">';
		}
		h += "</td>";

		h += '<td data-label="Tanggal"><div class="rcd-tgl">' + esc(k.tanggal_teks) + '</div><div class="rcd-meta">' + esc(k.hari) +
			(k.manual ? ' \u00b7 <span class="rcd-lencana">tambahan</span>' : "") + "</div>" +
			'<div><a class="rcd-buka" href="/desk/cuti-dokter/' + encodeURIComponent(k.nama_cuti) + '" target="_blank" rel="noopener">' + esc(k.nama_cuti) + "</a></div></td>";
		h += '<td data-label="Jam">' + (k.jam ? esc(k.jam) : '<span class="rcd-redup">\u2014</span>') + "</td>";
		h += '<td data-label="Dokter"><div class="rcd-nama">' + esc(k.nama_dokter) + "</div>" + (k.pengganti ? '<div class="rcd-meta">Pengganti: ' + esc(k.pengganti) + "</div>" : "") + "</td>";
		h += '<td data-label="Kegiatan"><span class="rcd-keg rcd-keg-' + esc(k.keg_kode) + '">' + esc(k.keg_singkat) + "</span>" +
			(k.hfis ? '<span class="rcd-hfis">HFIS ' + esc(k.hfis) + "</span>" : '<div class="rcd-hfis-kosong">HFIS belum diatur di jadwal</div>') +
			(k.hfis_daftar_ulang ? '<span class="rcd-hfis-daftar" title="' + esc(k.hfis_terdaftar_teks) + '">HFIS sudah didaftarkan kembali</span>' : "") +
			(k.hfis_berubah ? '<span class="rcd-hfis-ubah" title="Jam HFIS di jadwal berubah setelah pendaftaran">Jam HFIS berubah, ajukan ulang</span>' : "") + "</td>";
		h += '<td data-label="Status">' + pil(k) + "</td>";
		h += '<td class="rcd-teks" data-label="Catatan">' + (k.catatan ? esc(k.catatan) : '<span class="rcd-redup">\u2014</span>') +
			(k.waktu_eksekusi ? '<div class="rcd-meta">' + esc(k.waktu_eksekusi) + (k.nama_petugas ? " \u00b7 " + esc(k.nama_petugas) : "") + "</div>" : "") + "</td>";
		h += '<td class="rcd-aksi-sel" data-label="Aksi">' + aksiHtml(k) + "</td></tr>";
		return h;
	}

	function chipAktif(kode, teks, judul) {
		return '<span class="rcd-chip rcd-chip-aktif">' + esc(teks) +
			'<button type="button" class="rcd-chip-x" data-hapus="' + kode + '" title="' + esc(judul) +
			'" aria-label="' + esc(judul) + '">&times;</button></span>';
	}

	function chipHitung(kelas, label, nilai, judul) {
		return '<span class="rcd-chip ' + kelas + '" title="' + esc(judul) + '">' + label + " " + (nilai || 0) + "</span>";
	}

	function gambarRingkas() {
		var r = data.ringkasan || {};
		var h = "";
		var adaFilter = false;

		var pilihCuti = el("f-cuti");
		if (pilihCuti && pilihCuti.value) {
			adaFilter = true;
			var teksCuti = (pilihCuti.selectedIndex >= 0) ? String(pilihCuti.options[pilihCuti.selectedIndex].text || "") : "";
			var labelCuti = (pilihCuti.value === "__SEMUA__")
				? "Semua cuti dokter"
				: (pilihCuti.value + (teksCuti ? " \u00b7 " + teksCuti : ""));
			h += chipAktif("cuti", labelCuti, "Hapus filter cuti");
		}
		if (el("f-dokter").value) {
			adaFilter = true;
			h += chipAktif("dokter", "Dokter: " + labelTerpilih("dokter"), "Hapus filter dokter");
		}
		if (el("f-status").value !== "Belum") {
			adaFilter = true;
			h += chipAktif("status", "Status: " + el("f-status").value, "Kembali ke status Belum");
		}
		if (el("f-aktifkan").checked) {
			adaFilter = true;
			h += chipAktif("hfis", "Hanya pengajuan HFIS", "Tampilkan semua jenis kegiatan lagi");
		}
		if (el("f-terlewat").checked) {
			adaFilter = true;
			h += chipAktif("terlewat", "Termasuk yang terlewat", "Sembunyikan baris yang sudah lewat tanggalnya");
		}

		var jumlahTampil = barisTampil().length;
		h += '<span class="rcd-hitung">' +
			chipHitung("rcd-chip-belum", "Belum", r.belum, "Baris yang belum ditandai, termasuk yang sudah lewat tanggalnya") +
			chipHitung("rcd-chip-telat", "Terlambat", r.terlambat, "Bagian dari Belum yang tanggalnya sudah lewat") +
			chipHitung("rcd-chip-sudah", "Sudah", r.sudah, "Baris yang sudah ditandai dikerjakan") +
			chipHitung("rcd-chip-lewat", "Dilewati", r.dilewati, "Baris yang sengaja dilewati") +
			'<span class="rcd-hitung-total">' + jumlahTampil + " baris tampil</span>" +
			(adaFilter ? '<button type="button" class="rcd-bersih-filter" data-hapus="semua">Bersihkan filter</button>' : "") +
			"</span>";

		el("rcd-ringkas").innerHTML = h;

		var tombolBersih = el("rcd-bersih");
		if (tombolBersih) { tombolBersih.classList[adaFilter ? "remove" : "add"]("rcd-bersih-mati"); }
	}

	function gambarBaris() {
		var kotak = document.querySelector("#rcd-hal .rcd-kartu");
		var gulir = kotak ? kotak.scrollTop : 0;
		var daftar = barisTampil();

		if (!daftar.length) {
			el("rcd-tbody").innerHTML = '<tr><td colspan="8" class="rcd-kosong-besar">Tidak ada reminder untuk filter ini.<br>' +
				'Coba status "Semua", atau <button type="button" class="rcd-bersih-filter" data-aksi="bersih">bersihkan filter</button>.</td></tr>';
			return;
		}

		var h = "";
		daftar.forEach(function (k) { h += barisHtml(k); });
		el("rcd-tbody").innerHTML = h;
		if (kotak) { kotak.scrollTop = gulir; }
	}

	function pangkasPilihan() {
		var daftar = barisTampil();
		var ada = {};
		for (var i = 0; i < daftar.length; i++) { ada[kunciPilih(daftar[i])] = 1; }
		var sisa = {};
		for (var k in dipilih) { if (ada[k]) { sisa[k] = dipilih[k]; } }
		dipilih = sisa;
	}

	function perbaruiPilihan() {
		var daftar = barisTampil();
		var bisa = [];
		for (var i = 0; i < daftar.length; i++) { if (barisBisaDipilih(daftar[i])) { bisa.push(daftar[i]); } }
		var jumlah = 0;
		for (var j = 0; j < bisa.length; j++) { if (dipilih[kunciPilih(bisa[j])]) { jumlah++; } }

		var bar = el("rcd-pilih-bar");
		if (bar) { bar.classList[jumlah ? "remove" : "add"]("rcd-pilih-bar-mati"); }
		if (el("rcd-pilih-jumlah")) { el("rcd-pilih-jumlah").textContent = jumlah; }

		var tombol = el("rcd-pilih-tandai");
		if (tombol && !bulkJalan) {
			tombol.textContent = jumlah ? ("Tandai sudah (" + jumlah + ")") : "Tandai sudah";
			tombol.disabled = !jumlah;
		}

		var semua = el("rcd-pilih-semua");
		if (semua) {
			semua.checked = bisa.length > 0 && jumlah === bisa.length;
			semua.indeterminate = jumlah > 0 && jumlah < bisa.length;
			semua.disabled = !bisa.length;
		}
	}

	function gambar() {
		gambarRingkas();
		gambarBaris();
		perbaruiPilihan();
	}

	function pilihSemua(nyalakan) {
		var daftar = barisTampil();
		dipilih = {};
		if (nyalakan) {
			for (var i = 0; i < daftar.length; i++) {
				if (barisBisaDipilih(daftar[i])) {
					dipilih[kunciPilih(daftar[i])] = {
						nama_cuti: daftar[i].nama_cuti,
						tanggal: daftar[i].tanggal,
						kegiatan: daftar[i].kegiatan,
					};
				}
			}
		}
		gambarBaris();
		perbaruiPilihan();
	}

	function tandaiTerpilih() {
		if (sedangKirim || bulkJalan) { return; }
		var daftar = [];
		for (var k in dipilih) { daftar.push(dipilih[k]); }
		if (!daftar.length) { return; }
		konfirmasi("Tandai <b>" + daftar.length + "</b> baris reminder sebagai sudah?<br><br>" +
			"Baris yang keliru masih bisa dibuka lagi satu per satu lewat \u201cBuka lagi\u201d.",
			"Tandai " + daftar.length + " baris", function () { jalankanMassal(daftar); }, true);
	}

	function jalankanMassal(daftar) {
		bulkJalan = true;
		sedangKirim = true;
		var total = daftar.length;
		var ke = 0;
		var gagal = 0;
		var pesanGagal = "";
		var tombol = el("rcd-pilih-tandai");
		var tombolBersih = el("rcd-pilih-bersih");
		if (tombolBersih) { tombolBersih.disabled = true; }

		var jalan = function () {
			if (ke >= total) {
				bulkJalan = false;
				sedangKirim = false;
				dipilih = {};
				if (tombolBersih) { tombolBersih.disabled = false; }
				if (tombol) { tombol.disabled = true; }
				muat();
				if (gagal) {
					toast((total - gagal) + " baris ditandai, " + gagal + " gagal" +
						(pesanGagal ? ": " + pesanGagal : "") + ". Sisanya bisa dicoba lagi.");
				} else {
					toast(total + " baris ditandai sudah");
				}
				return;
			}
			var k = daftar[ke];
			ke++;
			if (tombol) { tombol.textContent = "Menyimpan " + ke + "/" + total + "\u2026"; }
			post("reminder_cuti_ubah_baris", {
				nama_cuti: k.nama_cuti, tanggal: k.tanggal, kegiatan: k.kegiatan, status: "Sudah",
			})
				.then(function (h) {
					if (h && h.exc) {
						gagal++;
						if (!pesanGagal) { pesanGagal = pesanGalat(h) || "gagal menyimpan"; }
					}
				})
				.catch(function () {
					gagal++;
					if (!pesanGagal) { pesanGagal = "jaringan bermasalah"; }
				})
				.then(jalan);
		};
		jalan();
	}

	function pesanGalat(h) {
		try {
			var m = JSON.parse(h._server_messages || "[]");
			if (m.length) { return String(JSON.parse(m[0]).message || "").replace(/<[^>]+>/g, ""); }
		} catch (e) { return ""; }
		return "";
	}

	function hapusToast(t) {
		if (t && t.parentNode) { t.parentNode.removeChild(t); }
	}

	function toast(teks, aksi, lama) {
		var t = document.createElement("div");
		t.className = "rcd-toast";
		var p = document.createElement("span");
		p.textContent = teks;
		t.appendChild(p);
		if (aksi && aksi.label && aksi.jalankan) {
			var b = document.createElement("button");
			b.type = "button";
			b.className = "rcd-toast-aksi";
			b.textContent = aksi.label;
			b.onclick = function () { hapusToast(t); aksi.jalankan(); };
			t.appendChild(b);
		}
		document.body.appendChild(t);
		setTimeout(function () { hapusToast(t); }, lama || (aksi ? 9000 : 4500));
		return t;
	}

	function post(metode, isi) {
		var token = (window.frappe && frappe.csrf_token) || "";
		return fetch("/api/method/" + metode, {
			method: "POST",
			credentials: "same-origin",
			headers: { "Content-Type": "application/json", "X-Frappe-CSRF-Token": token },
			body: JSON.stringify(isi),
		}).then(function (r) { return r.json(); });
	}

	function kirim(metode, isi, pesanSukses, sesudah, undo) {
		if (sedangKirim) { toast("Sedang diproses, tunggu sebentar\u2026"); return; }
		sedangKirim = true;
		return post(metode, isi)
			.then(function (h) {
				sedangKirim = false;
				if (h && h.exc) {
					var pesan = pesanGalat(h);
					if (pesan.indexOf("modified by another user") >= 0 || pesan.indexOf("diubah oleh pengguna lain") >= 0 || pesan.indexOf("deleted right now") >= 0) {
						toast("Data sedang dipakai proses lain. Kalau Anda mengklik dua kali, permintaan pertama mungkin sudah berhasil \u2014 halaman dimuat ulang.");
					} else {
						toast(pesan || "Gagal menyimpan");
					}
					muat();
					return;
				}
				if (pesanSukses) {
					toast(pesanSukses, (undo && undo.metode) ? {
						label: "Urungkan",
						jalankan: function () {
							kirim(undo.metode, undo.isi, undo.pesan, null, { metode: metode, isi: isi, pesan: pesanSukses });
						},
					} : null);
				}
				if (sesudah) { sesudah(h.message || {}); }
				muat();
			})
			.catch(function () { sedangKirim = false; toast("Gagal menyimpan"); muat(); });
	}

	function bukaCuti() {
		dokterId = "";
		penggantiId = "";
		el("c-dokter-cari").value = "";
		el("c-pengganti-cari").value = "";
		isiTanggal("c-mulai", bacaTanggal("f-tanggal") || hariIni());
		isiTanggal("c-sampai", bacaTanggal("f-tanggal") || hariIni());
        isiTanggal("c-kembali", "");
        kembaliDiubah = false;
        saranKembaliKunci = "";
        infoKembali("Tanggal praktik kembali diisi otomatis setelah dokter dan tanggal cuti dipilih, boleh diubah.");
        jadwalkanSaranKembali();
		el("c-catatan").value = "";
		tutupOpsi();
		el("rcd-form-cuti").classList.remove("rcd-modal-tutup");
		if (!dokterDaftar.length) { muat(); }
		el("c-dokter-cari").focus();
	}

	function tutupCuti() { el("rcd-form-cuti").classList.add("rcd-modal-tutup"); tutupOpsi(); }
	function tutupUbah() { el("rcd-form").classList.add("rcd-modal-tutup"); tutupOpsi(); }
	function tutupPeriode() { el("rcd-periode").classList.add("rcd-modal-tutup"); tutupOpsi(); }

	el("c-tutup").onclick = tutupCuti;
	el("p-tutup").onclick = tutupPeriode;
	el("f-tutup").onclick = tutupUbah;
	el("c-batal").onclick = tutupCuti;
	el("rcd-form-cuti").onclick = function (ev) { if (ev.target === this) { tutupCuti(); } };
	el("p-batal").onclick = tutupPeriode;
	el("rcd-periode").onclick = function (ev) { if (ev.target === this) { tutupPeriode(); } };
	el("rcd-f-batal").onclick = tutupUbah;
	el("rcd-form").onclick = function (ev) { if (ev.target === this) { tutupUbah(); } };

	el("c-simpan").onclick = function () {
		var mulai = bacaTanggal("c-mulai");
		var sampai = bacaTanggal("c-sampai");
        var kembali = bacaTanggal("c-kembali");
		if (!dokterId) {
			var ketik = String(el("c-dokter-cari").value || "").trim().toLowerCase();
			for (var i = 0; i < dokterDaftar.length; i++) {
				if (String(dokterDaftar[i].nama_dokter || "").toLowerCase() === ketik) { dokterId = dokterDaftar[i].dokter; break; }
			}
		}
		if (!dokterId) { toast("Pilih dokter dari daftar dulu"); el("c-dokter-cari").focus(); bukaOpsi("dokter"); return; }
		if (!mulai || !sampai) { toast("Isi rentang cuti mulai dan sampai (hh/bb/tttt)"); return; }
		if (sampai < mulai) { toast("Cuti Sampai tidak boleh lebih awal dari Cuti Mulai"); return; }
		isiTanggal("f-tanggal", mulai);
		el("f-cuti").value = "";
		el("f-status").value = "Semua";
		el("f-aktifkan").checked = false;
		el("f-terlewat").checked = false;
		tutupCuti();
		if (kembali && kembali <= sampai) { toast("Tanggal praktik kembali harus setelah tanggal selesai cuti"); return; }
        kirim("reminder_cuti_tambah_cuti", {
			dokter: dokterId,
			cuti_mulai: mulai,
			cuti_sampai: sampai,
            praktik_kembali: kembali || "",
			dokter_pengganti: penggantiId,
			catatan: el("c-catatan").value,
		}, "Cuti dibuat, baris reminder tersusun otomatis");
	};

	el("p-simpan").onclick = function () {
		var mulai = bacaTanggal("p-mulai");
		var sampai = bacaTanggal("p-sampai");
		if (!periodeCuti) { return; }
		if (!mulai || !sampai) { toast("Isi Cuti Mulai dan Cuti Sampai (hh/bb/tttt)"); return; }
		if (sampai < mulai) { toast("Cuti Sampai tidak boleh lebih awal dari Cuti Mulai"); return; }
		tutupPeriode();
		kirim("reminder_cuti_ubah_cuti", { nama_cuti: periodeCuti, cuti_mulai: mulai, cuti_sampai: sampai }, "Periode diubah, baris reminder disesuaikan");
	};

	el("rcd-f-simpan").onclick = function () {
		if (!kunci) { return; }
		kirim("reminder_cuti_ubah_baris", {
			nama_cuti: kunci.nama_cuti,
			tanggal: kunci.tanggal,
			kegiatan: kunci.kegiatan,
			tanggal_baru: bacaTanggal("f-tgl-baris"),
			jam: el("f-jam").value || "",
			kegiatan_baru: el("f-kegiatan").value,
			status: el("f-status-baris").value,
			keterangan: el("f-keterangan").value,
			catatan: el("f-catatan").value,
			ubah_keterangan: 1,
			ubah_catatan: 1,
		}, "Perubahan disimpan");
		tutupUbah();
	};

	function bukaPeriode(k) {
		periodeCuti = k.nama_cuti;
		el("p-cuti").value = k.nama_cuti;
		isiTanggal("p-mulai", k.cuti_mulai || k.tanggal);
		isiTanggal("p-sampai", k.cuti_sampai || k.tanggal);
		el("rcd-periode").classList.remove("rcd-modal-tutup");
	}

	function bukaUbah(k) {
		kunci = { nama_cuti: k.nama_cuti, tanggal: k.tanggal, kegiatan: k.kegiatan, status: k.status, manual: k.manual };
		var auto = !k.manual;
		el("rcd-f-sub").textContent = auto
			? "Baris ini dibuat otomatis dari data Cuti Dokter. Hanya status, keterangan, dan catatan yang bisa diubah di sini."
			: "Baris tambahan manual: semua isian boleh diubah.";
		el("rcd-f-cuti").value = k.nama_cuti;
		isiTanggal("f-tgl-baris", k.tanggal);
		el("f-jam").value = k.jam || "";
		el("f-kegiatan").value = k.kegiatan;
		el("f-status-baris").value = k.status;
		el("f-keterangan").value = k.keterangan || "";
		el("f-catatan").value = k.catatan || "";
		nonaktifTanggal("f-tgl-baris", auto);
		el("f-jam").disabled = auto;
		el("f-kegiatan").disabled = auto;
		el("rcd-form").classList.remove("rcd-modal-tutup");
	}

	document.addEventListener("click", function (ev) {
		var t = ev.target;
		if (!t || !t.getAttribute) { return; }

		if (t.getAttribute("data-hapus")) {
			ev.preventDefault();
			hapusFilter(t.getAttribute("data-hapus"));
			return;
		}

		if (t.getAttribute("data-menu")) {
			ev.preventDefault();
			tutupOpsi();
			bukaMenu(t);
			return;
		}

		var aksi = t.getAttribute("data-aksi");
		if (!aksi) {
			tutupMenu();
			if (t.id !== "c-dokter-cari" && t.id !== "c-pengganti-cari") { tutupOpsi(); }
			return;
		}
		ev.preventDefault();
		tutupMenu();
		if (aksi === "bersih") { bersihkanFilter(); return; }
		var k = {
			nama_cuti: t.getAttribute("data-nama"),
			tanggal: t.getAttribute("data-tanggal"),
			kegiatan: t.getAttribute("data-kegiatan"),
			manual: t.getAttribute("data-manual") === "1",
			status: t.getAttribute("data-status"),
			jam: t.getAttribute("data-jam"),
			dokter: t.getAttribute("data-dokter") || "",
			periode: t.getAttribute("data-periode") || "",
			cuti_mulai: t.getAttribute("data-cuti-mulai") || "",
			cuti_sampai: t.getAttribute("data-cuti-sampai") || "",
			keterangan: t.getAttribute("data-keterangan") || "",
			catatan: t.getAttribute("data-catatan") || "",
		};
		if (aksi === "sudah") {
			tandaiStatus(t, k, "Sudah", "Ditandai sudah");
		} else if (aksi === "batal") {
			tandaiStatus(t, k, "Belum", "Dikembalikan ke Belum");
		} else if (aksi === "ubah") {
			bukaUbah(k);
		} else if (aksi === "periode") {
			bukaPeriode(k);
		} else if (aksi === "hapus") {
			konfirmasi("Hapus baris tambahan ini?<br><br><b>" + esc(k.kegiatan) + "</b><br>" + esc(k.tanggal), "Hapus baris", function () {
				kirim("reminder_cuti_hapus_baris", { nama_cuti: k.nama_cuti, tanggal: k.tanggal, kegiatan: k.kegiatan }, "Baris dihapus");
			});
		} else if (aksi === "hapus-cuti") {
			konfirmasi("Hapus <b>seluruh</b> data cuti ini?<br><br>No. Cuti: <b>" + esc(k.nama_cuti) + "</b><br>Dokter: " + esc(k.dokter) +
				"<br>Periode: " + esc(k.periode) + "<br><br>Semua baris reminder cuti ini ikut terhapus dan tidak bisa dikembalikan.",
				"Hapus cuti", function () {
					kirim("reminder_cuti_hapus_cuti", { nama_cuti: k.nama_cuti }, "Cuti " + k.nama_cuti + " dihapus");
				});
		}
	});

	muat();

	// ===== form cepat: tambah catatan perubahan jam praktik =====
	function daftarDokterJam() {
		var sumber = null;
		if (data && data.daftar_pegawai_dokter && data.daftar_pegawai_dokter.length) {
			sumber = data.daftar_pegawai_dokter;
		} else if (dokterDaftar && dokterDaftar.length) {
			sumber = dokterDaftar;
		}
		if (!sumber) { return []; }
		var urut = sumber.slice(0);
		urut.sort(function (a, b) { return String(a.nama_dokter || "").localeCompare(String(b.nama_dokter || "")); });
		return urut;
	}

	function bukaFormJam() {
		var lama = document.getElementById("rj-modal");
		if (lama && lama.parentNode) { lama.parentNode.removeChild(lama); }
		var opsi = '<option value="">Pilih dokter</option>';
		daftarDokterJam().forEach(function (d) {
			opsi += '<option value="' + esc(d.dokter) + '">' + esc(d.nama_dokter || d.dokter) + "</option>";
		});
		var kotak = document.createElement("div");
		kotak.id = "rj-modal";
		kotak.className = "rcd-modal";
		kotak.innerHTML =
			'<style>#rj-modal input[type=date],#rj-modal input[type=time]{height:28px;border:1px solid #d1d8dd;border-radius:8px;padding:4px 8px;font-size:13px;color:#1f272e;background:#fff;font-family:inherit;box-sizing:border-box;width:100%}</style>' +
			'<div class="rcd-dialog" role="dialog" aria-modal="true" aria-labelledby="rj-judul">' +
			'<div class="rcd-dialog-head"><span id="rj-judul">Tambah Catatan Perubahan Jam</span><button type="button" class="rcd-dialog-tutup" id="rj-tutup" title="Tutup">&times;</button></div>' +
			'<div class="rcd-dialog-body">' +
			'<div class="rcd-help">Jam reguler hari itu, jam reguler H+1, catatan, dan pengingat pengembalian diisi otomatis saat disimpan.</div>' +
			'<div class="rcd-baris"><label for="rj-dokter">Dokter <span class="rcd-req">*</span></label><select id="rj-dokter">' + opsi + "</select></div>" +
			'<div class="rcd-baris"><label for="rj-tanggal">Tanggal perubahan <span class="rcd-req">*</span></label><input type="date" id="rj-tanggal"></div>' +
			'<div class="rcd-section">Jam khusus (di luar jam reguler)</div>' +
			'<div class="rcd-dua"><div class="rcd-baris"><label for="rj-um">UMUM mulai</label><input type="time" id="rj-um"></div><div class="rcd-baris"><label for="rj-us">UMUM selesai</label><input type="time" id="rj-us"></div></div>' +
			'<div class="rcd-dua"><div class="rcd-baris"><label for="rj-hm">HFIS mulai</label><input type="time" id="rj-hm"></div><div class="rcd-baris"><label for="rj-hs">HFIS selesai</label><input type="time" id="rj-hs"></div></div>' +
			'<div class="rcd-dua"><div class="rcd-baris"><label for="rj-bm">BY APP mulai</label><input type="time" id="rj-bm"></div><div class="rcd-baris"><label for="rj-bs">BY APP selesai</label><input type="time" id="rj-bs"></div></div>' +
			'<div class="rcd-baris"><label for="rj-alasan">Alasan / keterangan</label><input type="text" id="rj-alasan" placeholder="mis. praktik tambahan sore"></div>' +
			'<div class="rcd-help" id="rj-pesan" style="color:#b42318;margin:0;min-height:16px"></div>' +
			"</div>" +
			'<div class="rcd-dialog-foot"><button type="button" class="rcd-btn" id="rj-batal">Batal</button><button type="button" class="rcd-btn rcd-btn-utama" id="rj-simpan">Simpan</button></div>' +
			"</div>";
		document.body.appendChild(kotak);
		el("rj-tanggal").value = hariIni();
		el("rj-tutup").onclick = tutupFormJam;
		el("rj-batal").onclick = tutupFormJam;
		el("rj-simpan").onclick = simpanFormJam;
		kotak.onclick = function (ev) { if (ev.target === kotak) { tutupFormJam(); } };
		el("rj-dokter").focus();
	}

	function tutupFormJam() {
		var kotak = document.getElementById("rj-modal");
		if (kotak && kotak.parentNode) { kotak.parentNode.removeChild(kotak); }
	}

	function simpanFormJam() {
		var isi = {
			dokter: el("rj-dokter").value,
			tanggal: el("rj-tanggal").value,
			jam_umum_mulai: el("rj-um").value,
			jam_umum_selesai: el("rj-us").value,
			jam_hfis_mulai: el("rj-hm").value,
			jam_hfis_selesai: el("rj-hs").value,
			jam_by_app_mulai: el("rj-bm").value,
			jam_by_app_selesai: el("rj-bs").value,
			alasan: el("rj-alasan").value
		};
		if (!isi.dokter) { el("rj-pesan").textContent = "Pilih dokter lebih dulu."; return; }
		if (!isi.tanggal) { el("rj-pesan").textContent = "Tanggal perubahan wajib diisi."; return; }
		if (!isi.jam_umum_mulai && !isi.jam_hfis_mulai && !isi.jam_by_app_mulai) {
			el("rj-pesan").textContent = "Isi minimal satu jam khusus (UMUM, HFIS, atau BY APP).";
			return;
		}
		var tombol = el("rj-simpan");
		tombol.disabled = true;
		el("rj-pesan").textContent = "Menyimpan\u2026";
		post("simpan_perubahan_jam", isi)
			.then(function (h) {
				tombol.disabled = false;
				if (h && h.exc) {
					el("rj-pesan").textContent = pesanGalat(h) || "Gagal menyimpan.";
					return;
				}
				var hasil = (h && h.message) ? h.message : {};
				tutupFormJam();
				toast("Catatan perubahan jam tersimpan" + (hasil.tanggal_kembali ? " \u00b7 pengembalian " + hasil.tanggal_kembali : ""));
				muatRekap();
			})
			.catch(function () {
				tombol.disabled = false;
				el("rj-pesan").textContent = "Gagal menyimpan.";
			});
	}

	document.addEventListener("click", function (ev) {
		var t = ev.target;
		if (t && t.id === "rcd-rekap-tambah") { ev.preventDefault(); bukaFormJam(); }
	});

	// ===== dokter bisa diketik (typeahead) pada form tambah perubahan jam =====
	var rjCariSiap = false;

	function muatDokterJam(selesai) {
		fetch("/api/method/daftar_dokter_jadwal", { credentials: "same-origin" })
			.then(function (r) { return r.json(); })
			.then(function (h) {
				var baris = (h && h.message && h.message.dokter) || [];
				var pilih = document.getElementById("rj-dokter");
				if (baris.length && pilih) {
					var nilai = pilih.value;
					var isi = '<option value="">Pilih dokter</option>';
					baris.forEach(function (d) {
						isi += '<option value="' + esc(d.dokter) + '">' + esc(d.nama_dokter) +
							(d.unit ? " \u00b7 " + esc(d.unit) : "") + "</option>";
					});
					pilih.innerHTML = isi;
					if (nilai) { pilih.value = nilai; }
				}
				if (selesai) { selesai(); }
			})
			.catch(function () { if (selesai) { selesai(); } });
	}

	function pasangCariDokter() {
		var pilih = document.getElementById("rj-dokter");
		if (!pilih || document.getElementById("rj-dokter-cari")) { return; }

		var input = document.createElement("input");
		input.type = "text";
		input.id = "rj-dokter-cari";
		input.autocomplete = "off";
		input.placeholder = "Ketik nama dokter";
		input.setAttribute("role", "combobox");
		input.setAttribute("aria-expanded", "false");
		pilih.parentNode.insertBefore(input, pilih);
		pilih.style.display = "none";
		pilih.setAttribute("tabindex", "-1");
		pilih.setAttribute("aria-hidden", "true");
		input.focus();

		var panel = document.createElement("div");
		panel.id = "rj-dokter-opsi";
		panel.className = "rcd-opsi-melayang";
		panel.style.display = "none";
		document.body.appendChild(panel);

		var hasil = [];
		var sorot = -1;

		function tutupPanel() {
			panel.style.display = "none";
			panel.innerHTML = "";
			sorot = -1;
			input.setAttribute("aria-expanded", "false");
		}

		function posisiPanel() {
			var r = input.getBoundingClientRect();
			panel.style.left = r.left + "px";
			panel.style.top = (r.bottom + 2) + "px";
			panel.style.width = r.width + "px";
		}

		function pilihItem(idx) {
			var o = hasil[idx];
			if (!o) { return; }
			pilih.value = o.nilai;
			input.value = o.teks;
			var pesanEl = document.getElementById("rj-pesan");
			if (pesanEl) { pesanEl.textContent = ""; }
			tutupPanel();
		}

		function tampilkan() {
			var q = String(input.value || "").toLowerCase().trim();
			hasil = [];
			var opsi = pilih.options;
			for (var i = 0; i < opsi.length; i++) {
				if (!opsi[i].value) { continue; }
				var teks = opsi[i].text || "";
				if (!q || teks.toLowerCase().indexOf(q) >= 0) {
					hasil.push({ nilai: opsi[i].value, teks: teks });
				}
				if (hasil.length >= 60) { break; }
			}
			if (!hasil.length) {
				panel.innerHTML = '<div class="rcd-opsi-kosong">Dokter tidak ditemukan. Coba kata lain.</div>';
			} else {
				var html = "";
				hasil.forEach(function (o, idx) {
					var bagian = o.teks.split(" \u00b7 ");
					html += '<div class="rcd-opsi-item' + (idx === sorot ? " rcd-sorot" : "") + '" data-idx="' + idx + '">' +
						"<p><strong>" + esc(bagian[0]) + "</strong>" +
						(bagian[1] ? '<span class="rcd-opsi-kode">' + esc(bagian[1]) + "</span>" : "") +
						"</p></div>";
				});
				panel.innerHTML = html;
				var item = panel.querySelectorAll(".rcd-opsi-item");
				for (var j = 0; j < item.length; j++) {
					item[j].onmousedown = function (ev) {
						ev.preventDefault();
						pilihItem(parseInt(this.getAttribute("data-idx"), 10));
					};
				}
			}
			posisiPanel();
			panel.style.display = "block";
			input.setAttribute("aria-expanded", "true");
		}

		input.oninput = function () { sorot = -1; tampilkan(); };
		input.onfocus = function () { tampilkan(); };
		input.onblur = function () { setTimeout(tutupPanel, 120); };
		input.onkeydown = function (ev) {
			if (ev.key === "ArrowDown" || ev.key === "ArrowUp") {
				ev.preventDefault();
				if (!hasil.length) { tampilkan(); return; }
				sorot = sorot + (ev.key === "ArrowDown" ? 1 : -1);
				if (sorot < 0) { sorot = hasil.length - 1; }
				if (sorot >= hasil.length) { sorot = 0; }
				tampilkan();
			} else if (ev.key === "Enter") {
				if (panel.style.display !== "none" && sorot >= 0) {
					ev.preventDefault();
					pilihItem(sorot);
				}
			} else if (ev.key === "Escape") {
				tutupPanel();
			}
		};
		window.addEventListener("resize", function () {
			if (panel.style.display !== "none") { posisiPanel(); }
		});
	}

	if (!rjCariSiap) {
		rjCariSiap = true;
		var rjBukaLama = bukaFormJam;
		bukaFormJam = function () {
			rjBukaLama();
			pasangCariDokter();
			muatDokterJam(function () { pasangCariDokter(); });
		};
	}

	return { muat: muat };
})();
	};

	frappe.pages["reminder-cuti-dokter"].on_page_show = function (wrapper) {
		if (wrapper.rcd && wrapper.rcd.muat) { wrapper.rcd.muat(); }
	};
})();
