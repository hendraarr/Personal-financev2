# HANDOFF — Redesain UI/UX Personal Finance (v2, Geometric)

Lingkup: UI/UX + sistem animasi liquid (lihat bagian 6). Logika aplikasi, API (Google Apps Script), database (Google Sheet), antrean offline, perhitungan, dan ekspor tidak diubah. Animasi liquid sudah ditambahkan di fase kedua (bagian 6).

## 1. Desain dan perubahan yang selesai
- **Identitas visual**: latar putih bersih; aksen hijau dolar (`--deep #064e3b`), emerald (`--em #059669`), lime (`--lime #bef264`). Warna negatif tetap coral untuk pengeluaran.
- **Karakter geometris "Koin-folk"**: satu keluarga karakter (badan setengah lingkaran, kepala bulat, wajah dua titik, rambut dari lingkaran/blob). Ada 5 adegan (Beranda, Tambah, Statistik, Catatan, Pengaturan) plus logo. Empty state memakai bentuk blob + lingkaran dari CSS murni (`.eg`).
- **Navigasi**: mobile = bar mengambang berbentuk pil, tab aktif lime. Desktop (≥1000px) = sidebar kiri dengan logo.
- **Beranda**: hero total saldo dompet (dihitung dari data dompet asli lewat `bal()`), 3 kartu ringkasan (Wingstop, Maxim, Transaksi) dengan sudut geometris berbeda, dan grafik batang "Arus kas 7 hari" (pemasukan − pengeluaran, dari data asli).
- **Grafik kategori**: pie diganti donut berujung bulat (`pie()` di `app.js`), total di tengah.
- **Komponen**: segmented control pil, tombol pil, input dengan fokus emerald, KPI utama (`.kpi.wide`) berlatar hijau tua, tabel dan daftar disederhanakan, kartu `.sbox` yang bisa di-scroll tetap ada.
- **Responsif**: 1 kolom di mobile, 2 kolom ≥620px, 3 kolom + sidebar ≥1000px. Zoom tetap terkunci, input tetap 16px (anti auto-zoom iOS), safe-area dihormati.
- **Tema**: Siang (default baru) dan Malam (hijau gelap) tetap ada lewat variabel CSS. Pengguna yang sudah memilih Malam tetap Malam.
- **Teks**: label huruf besar dihapus (Beranda, Tambah, dst.). Teks tombol "SAVE" dan blok "SOURCE PROTOCOL" sengaja dipertahankan sesuai README.

## 2. File dibuat dan diubah
| File | Status | Catatan |
|---|---|---|
| `index.html` | Diubah | Markup baru: header, hero Beranda, kepala halaman berilustrasi, nav. Seluruh form/ID asli dipertahankan. CSS dan JS dipindah keluar. |
| `assets/css/styles.css` | Baru | Seluruh gaya: token, layout, komponen, nav, responsif. |
| `assets/js/illustrations.js` | Baru | Pustaka ilustrasi `ILL` + pengisi `[data-ill]`. |
| `assets/js/app.js` | Baru (dari skrip inline lama) | Logika asli dipindah apa adanya. Perubahan hanya: palet `PC`, fungsi `pie()` (donut), label periode Wingstop tanpa huruf besar, warna `theme-color`, span `.eg` di empty state, dan fungsi baru `rBars()` di akhir file. |
| `sw.js` | Diubah | Cache `v19` + 3 file aset baru ke daftar cache. |
| `manifest.json` | Diubah | `background_color` putih, `theme_color` emerald. |
| `Code.gs`, `README.txt` | Tidak berubah | Backend tidak disentuh. |

**Deploy**: upload SEMUA file, termasuk folder `assets/`, ke GitHub (bukan hanya index.html/sw.js/manifest.json seperti di README lama). Tanpa folder `assets/`, `sw.js` gagal meng-cache dan halaman tanpa gaya.

## 3. Struktur komponen baru
- `.main` → `header.top` (logo + judul) → `#sync` (status, tetap bisa diketuk) → `section.page` (tiap halaman, diawali `.phead` berilustrasi).
- Beranda: `.hero` (`#hBal`, `#hBalm`) → `.hgrid` (`#hW`, `#hM`, `#hE` + `#hWm/#hMm/#hEm`) → kartu `#hBars`.
- Form/statistik: `.card`, `.field`, `.grid`, `.row`, `.seg`, `.hrs`, `.kpi(.wide)`, `.order`, `.sbox`, `table`, `.empty > .eg`.
- Navigasi: `nav.nav` (berisi `.brand` yang hanya tampil di desktop).
- Ilustrasi: elemen `data-ill="home|add|stats|cat|set|logo"` diisi `ILL[nama]()`. Warna lewat kelas `.e .l .m .m2 .w .y .c .k .s`.
- Class dan ID yang dipakai JS (mis. `.order`, `.kpi`, `.pick`, `.empty`, `#kpis`, `#sSeg`) jangan diganti nama tanpa mengubah `app.js`.

## 4. Dependensi
- Tanpa build step, tanpa framework. Vanilla HTML/CSS/JS.
- `xlsx@0.18.5` dari CDN jsDelivr (hanya untuk Ekspor Excel, sama seperti sebelumnya).
- Font: tumpukan font sistem (Avenir Next / Segoe UI Variable / ui-rounded). Tidak ada font eksternal supaya tetap offline.
- Backend: Google Apps Script (`Code.gs`), tidak berubah.

## 5. Yang harus dilanjutkan developer berikutnya
1. **QA visual di perangkat nyata**: perubahan ini baru lolos cek sintaks JS dan kecocokan ID, belum diuji di browser. Cek iPhone Safari (input tanggal/bulan, safe-area, nav), Android Chrome, dan desktop ≥1000px, termasuk mode Malam.
2. ~~Animasi liquid~~ selesai (bagian 6). Sisa: animasi donut/batang saat data dimuat dan uji performa di HP kelas bawah.
3. Poles ilustrasi: tambah variasi karakter untuk kartu Maxim/Wingstop/Transaksi dan sub-tab Catatan (Discovery, Koin, Audit); ilustrasi saat ini baru satu per halaman.
4. Tabel besar (rekap harian/bulanan) masih berbentuk tabel yang bisa digeser. Pertimbangkan kartu per baris di mobile.
5. Grafik tambahan dari data asli: tren 12 bulan di Statistik (data sudah ada di tabel "Rekap 12 bulan").
6. Ganti dialog bawaan `alert/confirm/prompt` dengan modal/toast bergaya baru (logikanya tidak boleh berubah: `addWal`, `adjWal`, `delRow`, dst.).
7. Pertimbangkan font self-hosted (mis. Plus Jakarta Sans) di `assets/fonts/` lalu tambahkan ke `sw.js`.
8. Pecah `app.js` (satu file panjang, minified-style) menjadi modul: `api`, `state`, `render`, `forms`, `export`.

## 6. Sistem animasi geometric liquid (fase 2)
Teknologi: SVG + Web Animations API + CSS keyframes. Tanpa library, tanpa dependensi baru, tanpa filter gooey (mahal di mobile).

**Komponen**
1. **Page flood** (`liquid.js`, `flood()` + `draw()`): tiga pita cairan (lime, emerald, hijau dolar) menyapu layar dari titik tab yang diketuk, lalu mengalir keluar. Halaman diganti saat layar tertutup penuh (`SW`). Tepi pita bergelombang (sinus) dengan tonjolan di titik ketuk dan tiga tetesan kecil yang menyatu dengan pita. Mobile mengalir dari bawah ke atas; desktop (≥1000px) dari kiri ke kanan. Intro singkat saat aplikasi dibuka.
2. **Nav pill** (`place()`): latar tab aktif melebar menyatukan tab lama dan baru, lalu mengerucut ke tab tujuan.
3. **Morph-in konten** (`morphIn()`): kartu/form muncul seperti tetesan yang membentuk diri (opacity + transform + border-radius organik), berurutan. Dipakai saat masuk halaman, ganti segmen (`.seg`), Per bulan/Per tanggal, ketuk baris rekap, dan buka "Lainnya".
4. **Ripple** (`ripple()`): riak organik dari titik ketuk di `.seg`, `.tabs`, `.hrs`.
5. **Ambient** (`liquid.css`): blob di hero, KPI utama, sudut kartu Beranda, empty state, dan latar ilustrasi bergerak pelan (border-radius morph + translate/rotate).

**Cara kerja integrasi**: `liquid.js` dimuat setelah `app.js` dan membungkus fungsi global `page()`. Semua pemanggilan lama (`onclick="page(..)"`, `goStat`, setelah SAVE) otomatis ikut bertransisi. `app.js` tidak diubah. Klik dikirim lewat delegasi dokumen setelah handler asli selesai. Overlay `pointer-events:none` dan berada di bawah nav (z-index 4 vs 5), jadi navigasi tetap bisa diketuk. Ketuk tab lain saat transisi berjalan hanya mengganti tujuan.

**Performa**: satu overlay SVG (3 path, 40 titik) diperbarui lewat `requestAnimationFrame` hanya selama ±0,8 dtk, lalu `display:none`. Perangkat lemah (`hardwareConcurrency≤2` atau `deviceMemory≤2`) memakai 24 titik dan 0,62 dtk. Animasi ambient berhenti otomatis saat tab browser tersembunyi atau halaman `display:none`.

**Aksesibilitas/kontrol**: mati otomatis bila `prefers-reduced-motion`. Pengguna bisa Aktif/Mati di Pengaturan > Animasi liquid (disimpan di `localStorage` `pf_lq`, hanya preferensi tampilan seperti tema). Saat mati, kelas `lq-on` dilepas dan `page()` memanggil fungsi asli langsung.

**Penyetelan** (konstanta di atas `liquid.js`): `D` durasi, `N` jumlah titik gelombang, `T` ketebalan pita, `LG` jeda antar lapisan, `SW` titik pergantian halaman. Warna pita di `liquid.css` (`.lq-ov .c1/.c2/.c3`).

**File fase 2**
| File | Status |
|---|---|
| `assets/js/liquid.js` | Baru |
| `assets/css/liquid.css` | Baru |
| `index.html` | Diubah: tautan CSS/JS liquid + kartu "Animasi liquid" di Pengaturan |
| `sw.js` | Diubah: cache `v20` + 2 file baru |
| `assets/js/app.js`, `Code.gs`, API, penyimpanan | Tidak diubah |

**Dependensi baru**: tidak ada.

**Deploy**: upload ulang seluruh folder, termasuk `assets/css/liquid.css` dan `assets/js/liquid.js`.

**Untuk developer berikutnya**
- Belum diuji visual di perangkat nyata (iOS Safari, Android, desktop). Cek kemulusan 60fps di HP kelas bawah; bila berat, turunkan `N`/`D` atau matikan ambient.
- Menambah halaman/tab baru: beri `data-id` pada tombol nav; `page()` otomatis bertransisi. Komponen baru yang ingin morph-in cukup memanggil `LQ.morphIn(elemen)`.
- Ambient `.ill .m` memakai `transform-box:fill-box`; cek di Safari lama.
- Ide lanjutan: animasi donut/batang saat data berubah, dan transisi liquid untuk modal pengganti `alert/confirm`.


## 7. Fase 3 (Akun 4): Redesain visual form transaksi Pemasukan & Pengeluaran
**Temuan**: aplikasi tidak punya popup/modal sungguhan. "Popup tambah pemasukan/pengeluaran" adalah form `#formI` dan `#formE` di dalam kartu `#f-expense` (Tambah > Transaksi > segmen Pemasukan/Pengeluaran/Transfer). Keduanya diredesain di tempat, tanpa mengubah alur. Mengubahnya jadi modal sungguhan butuh JS baru (buka/tutup, fokus, tombol Esc) dan belum dikerjakan.

**Perubahan**
- Header form: ikon panah (hijau lime untuk Pemasukan, coral lembut untuk Pengeluaran) + judul + subjudul.
- Nominal dipindah ke atas dan dibuat besar (30px) dengan awalan "Rp" dalam panel mint. Angka Pengeluaran berwarna coral.
- Label punya ikon kecil (tanggal, dompet, kategori, catatan). Input/select 50px, sudut 16px, panah select kustom, placeholder "Opsional" di Catatan.
- Tombol "+" dompet/kategori jadi kotak 50px sejajar select. Tombol SAVE tinggi 54px (Pemasukan hijau emerald, Pengeluaran hijau tua). Teks "SAVE" dipertahankan.
- Responsif: 1 kolom di mobile; ≥620px dua kolom (nominal, header, dan tombol selebar penuh); ≤360px padding dan font nominal dikecilkan. Mode Malam didukung lewat variabel tema.
- Form Transfer tidak diubah markup-nya, hanya ikut gaya kartu/field/tombol agar satu kartu tetap konsisten.

**File**
| File | Status | Catatan |
|---|---|---|
| `assets/css/popup.css` | Baru | Seluruh gaya fase 3. Dimuat setelah `liquid.css`. |
| `index.html` | Diubah | Hanya markup `#formI`, `#formE`, kelas `txs` pada `#f-expense`, dan tautan `popup.css`. |
| `sw.js` | Diubah | Cache `v21` + `popup.css`. |
| `assets/js/app.js`, `liquid.js`, `liquid.css`, `styles.css`, `Code.gs`, API, Google Sheet | Tidak diubah | |

**Yang dijaga**: semua ID (`iAmt iDate iWal iNote eAmt eDate eWal eCat eNote formI formE`), `onclick="addWal()"`/`addCat()`, class `.txf` + `data-k`, serta handler `.num` tetap sama. Urutan field di DOM berubah (Nominal pertama), tetapi `app.js` tidak bergantung pada urutan.

**Belum dilakukan**
1. Belum diuji di browser/perangkat nyata; baru dicek kecocokan ID. Cek iPhone Safari (input tanggal, select kustom), Android, desktop ≥1000px, dan mode Malam.
2. Dialog `alert/confirm/prompt` bawaan (mis. saat `addWal`/`addCat` atau validasi SAVE) masih tampilan bawaan browser.
3. Opsional: ubah form menjadi bottom-sheet/modal sungguhan.
4. Form Maxim, Wingstop, dan Transfer belum mendapat header/nominal besar seperti dua form ini.

**Deploy**: upload ulang seluruh folder, termasuk `assets/css/popup.css`.


## 8. Fase 4 (Akun 4): Advanced liquid motion & transition engine untuk popup transaksi
Popup sungguhan sekarang ada. Kartu `#f-expense` (Pemasukan / Pengeluaran / Transfer, desain Akun 3) dipindahkan oleh JS ke dalam panel popup `#txPop`, dan dibuka dari peluncur baru `#txLaunch` di halaman Tambah > Transaksi. Desain visual kartu tidak diubah.

### 8.1 Alur pengguna
- Tambah > segmen Transaksi menampilkan kartu peluncur dengan 3 tombol (Pemasukan, Pengeluaran, Transfer). Ketuk tombol: `S.tx` diisi, `render()` dipanggil, lalu popup dibuka.
- Tutup: tombol X di kartu, ketuk scrim, atau Esc. Setelah SAVE berhasil, handler asli memanggil `page('home')`; popup menangkap panggilan itu, menutup dengan animasi, lalu meneruskan `page('home')` saat panel hampir habis (spring panel < 0,22), sehingga page flood liquid mulai ketika cairan popup masih mengalir turun.
- Ganti segmen Pemasukan/Pengeluaran/Transfer di dalam popup: tinggi panel dan bayangan beranimasi (FLIP, easing overshoot) karena tiap form berbeda tinggi.
- Tanpa JS (fallback): kartu tetap inline di halaman dan peluncur tersembunyi (`display:none` bawaan).

### 8.2 Sistem animasi (`assets/js/popup.js`)
Satu loop `requestAnimationFrame` menjalankan 7 benda spring: 3 lapisan cairan SVG (deep `#064e3b`, emerald, lime), panel, dan 3 tetesan. Tiap benda punya kekakuan, redaman, dan jeda sendiri.

| Benda | Buka (k, c, jeda) | Tutup (k, c, jeda) |
|---|---|---|
| Deep | 70, 13, 0 ms | 70, 17, 200 ms |
| Emerald | 85, 13,5, 70 | 85, 18, 130 |
| Lime | 100, 14, 140 | 100, 19, 70 |
| Panel | 120, 14,5, 230 | 130, 22, 0 |
| Tetesan 1-3 | 140, 15, 40/110/190 | 110, 19, 0/40/80 |

- **Momentum**: buka memakai spring kurang-teredam (overshoot sekitar 6% pada panel), tutup lebih teredam. Karena posisi adalah state fisika, animasi bisa dibalik di tengah jalan tanpa lompatan (tutup saat membuka, buka lagi saat menutup).
- **Bentuk lapisan cairan** (`blob()` + `pathOf()`): superellipse 40 titik (24 mode ringan) dihaluskan Catmull-Rom menjadi Bezier. Progres `u` 0 sampai 1 mengubah: genangan lebar tipis di luar tepi bawah layar, lalu kolom sempit yang meregang tinggi, lalu melebar menjadi persegi membulat seukuran panel + margin (22/14/7 px). Parameter bentuk: eksponen superellipse 2 sampai 6, taper tetesan (atas menyempit), skew, rotasi miring (-9/+7/-5 derajat, tanda dibalik saat menutup), riak radial 3 dan 5 lobus yang beranimasi, dan regang searah kecepatan dengan volume dijaga. Interpolasi titik kunci memakai Hermite/Catmull-Rom (`kf()`) agar kecepatan kontinu, bukan smoothstep per segmen.
- **Panel**: `translate3d` dari bawah layar, rotasi, skala tak seragam (kunci tinggi lebih cepat dari lebar, lalu squash/overshoot), `border-radius` persentase organik yang bermuara ke 28px Akun 3, dan `clip-path: inset(... round ...)` asimetris yang menyingkap dari bawah. Isi panel (judul, segmen, tiap anak form) muncul berurutan setelah panel terbentuk (u > 0,5) dan hilang lebih dulu saat menutup.
- **Penyatuan**: lapisan cairan memudar saat panel mendekati bentuk akhir (u 0,5 sampai 0,95) sehingga terlihat menyatu ke panel. Saat menutup urutannya dibalik: panel menyusut dulu, lapisan muncul kembali lalu mengalir turun (lime, emerald, deep terakhir) ke luar tepi bawah.
- **Scrim** mengikuti gerak cairan (bukan fade berdurasi tetap). **Bayangan** (`.pop-shadow`) elemen terpisah berukuran tetap dengan opacity saja, supaya box-shadow tidak digambar ulang tiap frame.
- **Responsif**: semua dimensi dihitung dari `measure()` (rect panel hasil layout + ukuran `#txPop`) saat dibuka dan saat `resize` ketika popup diam. Mobile: panel hampir selebar layar; desktop: lebar maksimal 560px, di tengah viewport; sidebar tertutup scrim. Padding stage menghormati safe-area.
- **Performa**: transform/opacity dominan; `will-change` dicabut setelah selesai; SVG disembunyikan (`.pop.rest`) saat popup diam. Mode ringan (`hardwareConcurrency<=2` atau `deviceMemory<=2`): 24 titik, tanpa tetesan dan tanpa clip-path. Penjaga fps: jika lebih dari 14 dari 40 frame pertama lebih lambat dari 26 ms, mode ringan menyala otomatis. Tab tersembunyi membuat animasi langsung ke keadaan akhir.
- **Aksesibilitas**: `role=dialog`, `aria-modal`, fokus pindah ke panel lalu kembali ke tombol peluncur, trap Tab, Esc menutup, `.main` dan `.nav` diberi `inert` saat popup terbuka. Bila animasi liquid dimatikan (Pengaturan atau `prefers-reduced-motion`; dibaca dari `html.lq-on`), popup muncul/hilang instan dengan fade 160 ms saja.

### 8.3 Integrasi tanpa mengubah app.js
`popup.js` dimuat setelah `liquid.js` dan membungkus `window.page` (menahan navigasi saat popup terbuka) dan `window.render` (hanya menampilkan/menyembunyikan `#txLaunch` sesuai `S.add==='expense'`). Ia membaca `S` global. Semua ID form, handler submit, `addWal()/addCat()`, dan antrean offline dipakai apa adanya. API publik: `TXPOP.open()`, `TXPOP.close()`, `TXPOP.state` (`closed | opening | open | closing`).

### 8.4 File
| File | Status | Catatan |
|---|---|---|
| `assets/js/popup.js` | Baru | Engine spring, bentuk cairan, panel, integrasi. |
| `assets/css/popup-motion.css` | Baru | Wadah `.pop`, scrim, SVG, bayangan, stage, tombol X, gaya peluncur `.txl*`. |
| `index.html` | Diubah | Kartu peluncur `#txLaunch` sebelum `#f-expense`; tautan CSS dan JS baru. |
| `sw.js` | Diubah | Cache `v22` + 3 file baru. |
| `app.js`, `liquid.js`, `liquid.css`, `styles.css`, `popup.css`, `Code.gs`, API, Google Sheet | Tidak diubah | |

### 8.5 Pengujian (Chromium headless, Playwright)
Lolos tanpa error JS: buka/tutup di 390x800 dan 1280x800 (frame tengah dicek visual), interupsi tutup lalu buka saat animasi, ganti segmen di dalam popup (tinggi 676 ke 746 px mengalir), Esc, `page('home')` saat popup terbuka (popup menutup lalu halaman Beranda aktif), input `.num` tetap hanya angka, mode animasi mati (instan), dan sekitar 62 frame/detik pada render perangkat lunak.
Belum diuji: SAVE sungguhan ke Google Sheet (tidak ada kredensial API di sini; alur lewat `page('home')` sudah dicek), perangkat nyata (iOS Safari, Android kelas bawah), dan keyboard layar mobile saat popup terbuka.

### 8.6 Yang masih perlu dikerjakan (Akun 5)
1. **Uji perangkat nyata**: kemulusan 60 fps di HP kelas bawah, `clip-path: inset(... round ...)` di Safari lama, dan input tanggal di dalam panel. Bila berat, turunkan titik (`lite?24:40`), matikan tetesan, atau kecilkan spring.
2. **Keyboard layar mobile**: saat input fokus, tinggi viewport menyusut. Panel sudah punya `max-height:100%` dan bisa di-scroll, tetapi belum ada penyesuaian `visualViewport`; pertimbangkan `measure()` ulang saat keyboard muncul.
3. **Dialog bawaan** (`alert/confirm/prompt`, termasuk pesan "Pemasukan tersimpan") masih native dan tampil sebelum popup menutup. Mengganti dengan toast/modal bergaya liquid berarti mengubah handler asli, jadi belum dilakukan.
4. **Menutup dengan gestur**: belum ada tarik ke bawah untuk menutup (bisa memakai state spring yang sama: set `B[i].x` dari jarak tarik).
5. **Form lain** (Maxim, Wingstop) belum memakai popup. Pola pemindahan kartu + peluncur bisa direplikasi dengan menggeneralisasi `popup.js` (kartu, peluncur, judul dialog sebagai parameter).
6. **Penyetelan gerak**: konstanta `OPEN`/`CLOSE` (spring), `SP` (ukuran, margin, kemiringan per lapisan), titik kunci di `blob()` dan `paint()`, warna di `popup-motion.css` (`.pop-liq .c1/.c2/.c3`).
7. Pada layar sangat pendek, panel lebih tinggi dari viewport akan di-scroll di dalam; bentuk cairan memakai tinggi panel yang sudah dibatasi, jadi tetap valid, tetapi perlu dicek di landscape HP.

**Deploy**: upload ulang seluruh folder, termasuk `assets/css/popup-motion.css` dan `assets/js/popup.js`.


## 9. Fase 5 (Akun 5): Advanced Add & Edit Transaction Experience
Lingkup: hanya lapisan visual/animasi di atas form Pemasukan/Pengeluaran dan daftar transaksi. `app.js`, `popup.js`, `Code.gs`, API, Google Sheet, struktur data, validasi, dan antrean offline **tidak diubah**. Animasi Akun 2-4 (page flood, nav pill, popup liquid) tetap utuh. Delete dan animated balance sengaja tidak dikerjakan (Akun 6+).

### 9.1 File
| File | Status | Catatan |
|---|---|---|
| `assets/js/txedit.js` | Baru | Seluruh logika fase 5. Dimuat setelah `popup.js`. IIFE, API publik `TXEDIT.start(btn)`, `TXEDIT.editing`. |
| `assets/css/txedit.css` | Baru | Variabel identitas warna, fokus field, chip, badge edit, ghost, overlay sukses. |
| `index.html` | Diubah | Hanya menambah `<link txedit.css>` dan `<script txedit.js>`. |
| `sw.js` | Diubah | Cache `v23` + 2 file baru. |
| lainnya | Tidak diubah | |
**Deploy**: upload ulang seluruh folder termasuk dua file baru.

### 9.2 Komponen dan animasi
- **Identitas per jenis**: `html[data-tx]` (diisi dari `S.tx` lewat pembungkus `render`) mengatur `--txa/--txa2/--txd/--txp/--txon`. Pemasukan = hijau/lime; Pengeluaran = coral/merah tua. Lapisan cairan popup (`.pop-liq .c1/.c2/.c3/.d1-.d3`) ikut berganti warna untuk Pengeluaran.
- **Transisi antar-input**: field aktif naik + membesar (overshoot), field lain meredup, garis gradien tumbuh dari kiri (`::after`, easing `cubic-bezier(.3,1.35,.4,1)`).
- **Nominal** (`#iAmt`, `#eAmt`): tiap ketikan memberi denyut squash/stretch pada panel nominal, ripple dari sisi kanan, dan pratinjau "Rp 25.000" (`.txx-prev`) yang naik dari bawah.
- **Chip** (`#iWal`, `#eWal`, `#eCat`): dibangun otomatis dari `<select>` (select tetap sumber data; chip dibangun ulang via MutationObserver saat `addWal/addCat` mengubah opsi). Pil cairan (`.txx-pill`) berpindah antar chip dengan meregang, menipis dan miring di tengah jalan; chip terpilih squash-stretch + ripple.
- **Feedback kirim**: dibungkus di `window.page`. Saat SAVE sukses (handler asli memanggil `page('home')`) muncul overlay: cincin memantul, centang/panah tergambar, nominal naik (~760 ms), baru popup menutup lewat alur Akun 4 lalu page flood. Nominal diambil dari event `submit` fase capture (karena form sudah di-reset saat `page('home')`).
- **Validasi gagal**: pembungkus `alert` -> panel bergetar + panel nominal berdenyut merah (hanya untuk pesan "Isi nominal"/"Pilih dompet").
- **Edit**: tombol `Edit` disisipkan otomatis di samping `Hapus` pada baris `expense`/`income` (MutationObserver membaca `onclick="delRow('expense|income','id')"`, jadi daftar mana pun otomatis ikut). Klik: (1) ghost klon baris terbang ke tengah layar sambil squash/rotasi lalu memudar bersama cairan popup, baris asli meredup (`.txx-lift`) dan memantul kembali saat popup tertutup; (2) form diisi data lama sebelum popup terbuka (tanggal, dompet, kategori, catatan), judul jadi "Edit ...", badge `EDIT` + tanggal/nominal muncul; (3) tiap field terungkap dengan `clip-path` bergantian; (4) nominal menghitung naik dari 0 ke nilai lama (ease-out-expo), chip menyorot pilihan lama.
- **Simpan hasil edit**: memakai handler SAVE asli (validasi + `addRow` + antrean tidak disentuh) sehingga membuat entri baru (id baru, tanggal dari form); setelah sukses entri lama dihapus lewat `silentDel` (salinan `delRow` tanpa `confirm`, memakai antrean `del` yang sama). Batal (X/scrim/Esc) membersihkan state dan mereset form.
- Semua animasi lewat WAAPI, patuh `html.lq-on` dan `prefers-reduced-motion` (mati = tanpa animasi, hasil tetap benar).

### 9.3 Pengujian (Chromium headless)
Lolos tanpa error JS: chip terbentuk dari select, tema `data-tx`, SAVE pengeluaran (overlay muncul lalu popup menutup, data tersimpan), klik Edit (badge, nominal terisi 25000, popup terbuka), SAVE edit (jumlah entri tetap 1, entri lama terganti). Tangkapan layar edit mode dicek visual di 390x800.
Belum diuji: perangkat nyata (iOS Safari, Android kelas bawah), keyboard layar, SAVE ke Google Sheet sungguhan, mode Malam untuk warna baru, tombol Edit di setiap daftar nyata (diuji pada baris sintetis berformat sama dengan `del()`).

### 9.4 Pekerjaan tersisa (Akun 6)
1. Delete beranimasi (ganti `delRow`/`confirm`) dan animated balance (belum dikerjakan sesuai batasan).
2. Edit mempertahankan id? Saat ini id baru; jika perlu id sama, butuh aksi update di API (tidak diubah di fase ini).
3. Chip mengulang pilihan di bawah `<select>`; pertimbangkan menyembunyikan select di mobile bila chip sudah cukup.
4. Edit hanya Pemasukan/Pengeluaran; Transfer, Maxim, Wingstop belum.
5. `alert` sukses ("Transaksi tersimpan.") masih native di versi repo; ganti toast agar tidak menunda overlay sukses.
6. Uji 60 fps di HP kelas bawah (ghost + pil + clip-path), dan keyboard layar saat edit.


## 10. Fase 6 (Akun 6): Delete, Success/Error Feedback, Loading
Lingkup: lapisan feedback di atas sistem yang ada. `Code.gs`, API, Google Sheet, struktur data, antrean offline, `popup.js`, `txedit.js` (Akun 5) tidak diubah. Animated balance belum dikerjakan (Akun 7).

### 10.1 File
| File | Status | Catatan |
|---|---|---|
| `assets/js/feedback.js` | Baru | Dimuat **sebelum** `app.js` (hanya memakai global app secara lazy: `Q`, `flushing`, `delRow`, `TXPOP`). |
| `assets/css/feedback.css` | Baru | Dialog, toast, ghost hapus, tetesan, loader gelombang, `#sync` loader. |
| `assets/js/app.js` | Diubah (mekanis) | Semua `confirm(`/`prompt(`/`prm(` kini `await askC(`/`await askP(`; fungsi pembungkusnya dijadikan `async` (`delRow delKom delWal delCat adjWal applyAudit clearAll addWal addCat load exportX restore`). Logika, API, validasi tidak berubah. `askC/askP` didefinisikan di `feedback.js`. |
| `index.html`, `sw.js` | Diubah | Tautan file baru; cache `v24`. |
**Deploy**: upload semua file termasuk dua file baru dan `app.js` baru.

### 10.2 Komponen
- **Dialog liquid** `dlg()`: kartu tumbuh dari titik baris/tombol (translate+scale dari 15%, radius 50% -> 30px, overshoot), ikon blob yang terus bermorf, Esc/klik scrim = batal, trap Tab, `role=alertdialog`. `askC`, `askP` memakainya (menggantikan dialog bawaan di seluruh app).
- **Hapus**: klik di fase capture pada tombol `delRow(...)` dicegat -> dialog -> baris dikloning jadi ghost (loader gelombang) -> `delRow` asli dipanggil dengan `confirm/askC` sementara dibypass -> tunggu `flushing` selesai (maks 6 dtk, min 420 ms) -> hasilnya: terkirim = toast hijau, masih di antrean `Q` (offline) = toast kuning. Ghost lalu terurai: menyusut/pipih/bulat + 7 tetesan jatuh bergravitasi; baris di bawahnya naik lewat FLIP dengan overshoot. Bila `delRow` melempar error: baris dikembalikan + getar + toast error, data tidak berubah. Berlaku untuk semua baris `.order` (bukan hanya transaksi).
- **Toast** `fbToast(kind,msg,{retry})` (`window.alert` kini toast): tetes -> pil (squash/stretch), cincin riak untuk sukses, getar untuk error. Klasifikasi pesan lewat regex di `window.alert`. Sukses disembunyikan saat popup terbuka (overlay sukses Akun 5 yang menggantikan).
- **Error**: toast merah dengan pesan lengkap, field dompet/kategori kosong bergetar merah (`.fb-bad`), `unhandledrejection` -> toast + data form tetap (reset form hanya dijalankan handler asli setelah sukses), status `#sync` berawalan ⚠ -> toast dengan tombol "Coba lagi" (klik status).
- **Loading**: tombol SAVE yang `disabled` mendapat gelombang cairan bergerak (CSS); `#sync` bertuliskan connecting/Memuat/Menyimpan memakai titik yang bermorf.

### 10.3 Pengujian (headless Chromium)
Lolos tanpa error JS: dialog hapus (tangkapan layar dicek), konfirmasi -> ghost muncul -> entri terhapus dari data, antrean kosong, toast "Entri dihapus.", toast error untuk "Isi nominal.".
Belum diuji: perangkat nyata, jalur offline/antrean sungguhan (toast kuning), jalur error `delRow`, kegagalan SAVE ke Google Sheet, mode Malam.

### 10.4 Pekerjaan tersisa (Akun 7)
1. Animated balance (belum disentuh).
2. Tombol Hapus di tabel (`tr`) tidak punya ghost (hanya dialog + toast); tambahkan morph baris tabel.
3. Teks regex klasifikasi toast di `window.alert` rapuh terhadap perubahan pesan; pertimbangkan memanggil `fbToast` langsung dari `app.js`.
4. Uji 60 fps di HP kelas bawah (ghost + tetesan) dan mode `prefers-reduced-motion`.


## 11. Fase 7 (Akun 7): Animated Balance & Microinteraction System
Lingkup: tampilan saja. Perhitungan (`bal()`, `sum()`, dst.), `app.js`, `Code.gs`, API, Google Sheet, struktur data, sistem transaksi, dan semua animasi Akun 1-6 tidak diubah.

### 11.1 File
| File | Status | Catatan |
|---|---|---|
| `assets/js/motion.js` | Baru | Dimuat setelah `txedit.js`. API: `MOTION.play(id)` (uji manual). |
| `assets/css/motion.css` | Baru | Token gerak, state tekan/hover/fokus, loading tombol, kartu. |
| `index.html`, `sw.js` | Diubah | Tautan baru; cache `v25`. |
**Deploy**: upload ulang seluruh folder.

### 11.2 Saldo beranimasi (`#hBal`, `#hM`, `#hW`, `#hE`)
- App tetap menulis teks akhirnya sendiri. `motion.js` mengamati (MutationObserver) lalu menampilkan angka antara (ease-out-expo, 750-1600 ms, sesuai besar selisih) dan di akhir **menulis ulang teks asli persis** dari app (`s.final`). Render ulang di tengah animasi = retarget dari angka yang sedang tampil. Teks yang bukan nominal murni diabaikan.
- Naik: teks lime/hijau + glow, chip `+Rp ...` naik dan memudar, cincin riak lime dari angka hero. Turun: coral, chip `−Rp ...` turun, cincin coral. Angka juga squash/skew searah gerak.
- **Rangkaian gerak**: SAVE -> overlay sukses (Akun 5) -> popup menutup -> page flood -> setelah ~520-650 ms (IntersectionObserver + pemantau `pop-open`) angka saldo berjalan dari nilai yang terakhir DILIHAT pengguna ke nilai baru. Selama popup terbuka/hero tersembunyi animasi ditunda (tidak terbuang). Pemuatan pertama: hitung naik dari Rp0.
- Mode ringan (`hardwareConcurrency<=2`): tanpa cincin dan tanpa animasi masuk kartu.

### 11.3 Microinteraction (satu karakter: spring `cubic-bezier(.3,1.35,.4,1)`, keluar `(.2,.9,.25,1)`)
- Tombol/segmen/nav/chip/kartu peluncur: state tekan squash (`scale(.94,.9)`, 120 ms), lepas memantul 500 ms; hover (hanya `hover:hover & pointer:fine`) naik 1-3 px + bayangan; ripple organik (`.mo-rip`, blob bermorf) saat pointerdown; fokus-visible Akun 2 dipertahankan.
- Input: ring fokus tumbuh dengan spring, label bergeser dan berwarna emerald, kotak mengembang halus (di luar form popup, yang sudah punya efek Akun 5).
- Dropdown: `change` pada `<select>` memberi denyut; chip kategori mengikuti tekan/hover yang sama.
- Navigasi: ikon tab memantul (naik, squash, miring) saat diketuk; hover ikon miring.
- Kartu transaksi `.order` dan kartu Beranda: hover angkat, ditekan mengecil; baris masuk bertahap (maks 14, delay 40 ms) hanya dalam 1,2 dtk setelah navigasi/segmen, bukan tiap render.
- Loading: semua `.btn[disabled]` (selain form popup dari Akun 6) memakai gelombang cairan yang sama.
- `prefers-reduced-motion` mematikan transisi/cincin/chip; animasi JS juga mati saat `html.lq-on` tidak aktif.

### 11.4 Pengujian (headless Chromium)
Lolos tanpa error JS: pemasukan 1.250.000 menghitung naik (pecahan antara terlihat), chip delta muncul, lalu pengeluaran 300.000 menurunkan; teks akhir sama persis dengan hasil `sum(D.wallet,bal)` + `rp()` (Rp 950.000).
Belum diuji: perangkat nyata (60 fps HP kelas bawah), mode Malam untuk warna baru, interaksi sentuh/hover manual, alur lengkap lewat popup + flood di perangkat nyata.
Catatan: saat animasi mulai, teks melompat dari angka akhir ke angka awal (tertutup page flood); bila tampak, simpan teks lama di `change()` dengan hati-hati agar akurasi tetap terjamin.

### 11.5 Pekerjaan tersisa (Akun 8)
1. QA perangkat nyata dan tuning durasi/ambang `lite`.
2. Animasi serupa untuk KPI Statistik dan angka di tabel (saat ini hanya 4 angka Beranda).
3. Animasi donut/batang saat data dimuat (sisa dari catatan Akun 2).
4. Tombol Hapus di tabel `tr` (ghost), mode Malam, dan uji aksesibilitas pembaca layar untuk angka yang berubah (`aria-live` belum ditambahkan).
