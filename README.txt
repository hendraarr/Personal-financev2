PERSONAL FINANCE — Maxim, Wingstop, Transaksi (data di Google Sheet)

UPDATE (wajib urut, Code.gs berubah lagi: ada sheet baru "Pengaturan" 2 kolom baru di sheet Maxim, kolom "hours" di Wingstop, kolom dompet dan "odo" di Maxim, dan sheet baru: Pemasukan, Transfer, Discovery, Koin):
1. script.google.com > buka proyek lama > ganti SELURUH isi dengan Code.gs baru,
   isi SECRET dengan kode yang SAMA seperti sebelumnya. Save.
2. Deploy > Manage deployments > ikon pensil > Version: New version > Deploy.
   (URL tetap sama, tidak perlu salin ulang.)
3. Upload index.html, sw.js, manifest.json ke GitHub (timpa yang lama).
4. Buka app, tab Pengaturan, cek status ☁ hijau.
   Sheet lama "Data" otomatis jadi sheet "Maxim"; data lama aman.

SETUP BARU: lihat langkah di versi sebelumnya (script.google.com, New project, tempel Code.gs, Deploy sebagai Web app: Execute as Me, Access Anyone).

ATURAN HITUNG (diubah di app: tab Pengaturan > Tarif & komisi)
- Maxim: komisi % dari pendapatan (tip tidak kena), bensin Rp per km, bersih = pendapatan - komisi + tip - bensin
- Wingstop: pilih durasi 3-6 jam x tarif per jam
- Persentase/tarif disimpan per entri saat dicatat, jadi riwayat lama tidak berubah kalau pengaturan diganti.
  Entri lama sebelum fitur ini dianggap komisi 15%, bensin Rp166/km, tarif Wingstop sesuai yang tersimpan.
- Dompet: saldo = saldo awal + penyesuaian - transaksi. "Sesuaikan" di Pengaturan > Dompet, riwayatnya tampil di bawahnya.

PERIODE GAJI WINGSTOP: tanggal 21 sampai 20 bulan berikutnya, diberi nama bulan akhirnya
(contoh: periode Desember = 21 Nov sampai 20 Des). Dipakai di Beranda, Statistik Wingstop (per bulan/12 bulan), dan ringkasan Excel.

ANTREAN OFFLINE
- Entri baru (Maxim, Wingstop, transaksi, penyesuaian saldo) disimpan dulu di HP, lalu dikirim ke Google Sheet.
- Kalau gagal/offline, tetap tersimpan dan ditandai "menunggu kirim"; terkirim otomatis saat online/app dibuka. Ketuk tulisan status di atas untuk kirim manual.
- Tiap entri punya id unik, jadi kirim ulang tidak membuat data dobel.
- Antrean hilang kalau data browser dihapus sebelum terkirim. Tambah dompet/kategori dan ubah tarif tetap butuh internet.

PEMASUKAN KE DOMPET
- Saat input Maxim, pilih "Masuk ke dompet" (wajib, default CASH (Hendra), dibuat otomatis kalau belum ada).
- Maxim: pendapatan + tip masuk ke dompet yang dipilih (komisi dan bensin tidak mengurangi saldo; catat sebagai transaksi kalau mau).
- Saldo dompet = awal + pemasukan + penyesuaian - transaksi.

BENSIN MAXIM
- Sementara: estimasi per order (jarak order x Rp/km di Pengaturan).
- Kalau KM awal & KM akhir (odometer) diisi di Statistik Maxim (per bulan atau per tanggal), bensin periode itu = (akhir - awal) x Rp/km dan menggantikan estimasi.
- Odometer bulan menimpa semua; kalau hanya odometer tanggal yang diisi, tanggal itu pakai odometer dan tanggal lain tetap estimasi per order.
- Disimpan di sheet "Pengaturan" (id odoS_, odoE_, odoR_). Hapus odometer = kembali ke estimasi.
- Fitur "masuk ke dompet" hanya untuk Maxim (Wingstop tidak).

FITUR TERBARU
- Tambah > Transaksi: Pemasukan, Pengeluaran, Transfer antar dompet. Daftar/hapus pemasukan & transfer ada di Statistik > Transaksi.
- Tab Catatan: Transportasi (estimasi bensin habis = KM + liter x jarak per liter), Discovery (nama + link Google Maps), Koin (saldo + riwayat), Audit (Koin: hitung dan sesuaikan saldo koin; Uang Cash: hitung lembar, hanya dilihat).
- Statistik Maxim: odometer dan saldo (komisi) diisi per TANGGAL saja. Komisi tanggal = saldo awal + tambahan - saldo akhir. Sebelum diisi memakai estimasi per order.
- Statistik Maxim: Rekap harian (pilih bulan, default bulan ini).

INPUT MAXIM (terbaru)
- Isi Pendapatan -> Enter -> Tip -> Enter -> KM sekarang (odometer). Tip default kosong. Tidak ada jam mulai/selesai di form.
- Jarak order = KM sekarang - KM sebelumnya (order terakhir yang punya odometer); bensin = jarak x tarif per km. Order pertama jadi patokan awal (jarak 0).
- Jam kerja Maxim diisi per tanggal di Statistik > Maxim > Per tanggal (Mulai ngemaxim / Selesai). Dari situ dihitung total durasi dan bersih per jam.
- Catatan > Note: estimasi bensin habis = KM + liter x 60 km/liter.
- Pengaturan: hanya Tema dan Sinkron Google Sheet; sisanya di tombol "Lainnya".

TAMPILAN
- Urutan tab: Beranda, Tambah, Catatan, Statistik, Pengaturan.
- Zoom dikunci (viewport, touch-action, dan blok gesture). Ukuran teks kotak isian 16px agar iPhone tidak auto-zoom saat mengetik.
- Margin kiri dan kanan sama di semua lebar layar (dites 320 sampai 1024 px).

UI TERBARU
- Beranda: kartu Maxim = total bulan ini (order, km, durasi, kotor, komisi, bensin, bersih).
- Statistik Maxim: Rekap harian menggantikan Rekap per tanggal (ketuk baris untuk detail). Wingstop dan Transaksi tetap punya Rekap per tanggal.
- Pengaturan: SOURCE PROTOCOL (API/TOKEN + Password + SAVE). Status: connecting to server... / connected.
- Navigasi: ikon SVG seragam 24px, label huruf besar.

DICICIL (Statistik Maxim > Per tanggal)
- Jam kerja, odometer, dan saldo/komisi boleh diisi sebagian (jam mulai, KM awal, saldo awal dulu). Tersimpan dan muncul lagi saat dibuka.
- Selama belum lengkap (ada awal dan akhir), statistik tetap memakai per order. Setelah lengkap baru memakai angka yang diisi.
- Mengosongkan salah satu kolom lalu Simpan = bagian itu kembali ke per order.

UPDATE BESAR (Code.gs ver 7: kolom biaya admin di sheet Transfer)
- Beranda: kartu rata tengah; Maxim 2 baris; Wingstop 2 baris; Transaksi = top 3 kategori + persen.
- Statistik Transaksi bulanan: Cashflow, Pemasukan/Pengeluaran, rata-rata per hari, Jenis Akun (+total), Kategori (pie + tabel), Lainnya (Rekap harian, Rekap bulanan, Pemasukan & Transfer).
  Per tanggal: Cashflow hari itu, Pemasukan/Pengeluaran, Transaksi hari ini (termasuk order Maxim yang masuk dompet dan biaya admin).
  Pemasukan = pemasukan + Maxim yang masuk dompet; Pengeluaran = transaksi + biaya admin. Transfer tidak dihitung. Wingstop tidak masuk dompet jadi tidak dihitung.
- Statistik Wingstop: pilih periode, KPI, Riwayat (bisa dihapus), Rekap per periode, Rekap bulanan.
- Daftar (List Orderan, Riwayat, Transaksi hari ini) terbaru di atas dalam kotak yang bisa di-scroll.
- Tambah > Transaksi > Transfer: Biaya admin (Tidak ada / pilih dompet lalu isi nominal).
- Tombol simpan = SAVE. Teks bayangan dikosongkan kecuali tab Catatan.
