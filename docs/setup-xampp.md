# Setup lokal dengan XAMPP (MySQL + phpMyAdmin)

## 1. Siapkan database
1. Instal XAMPP (xampp.apachefriends.org). Buka XAMPP Control Panel, **Start** untuk **Apache** dan **MySQL**.
2. Buka `http://localhost/phpmyadmin` → **New** → nama database `izinin`, collation `utf8mb4_unicode_ci` → **Create**.
3. Klik database `izinin` di kiri → tab **Import** → pilih file `database/01_schema.sql` → **Import**. Pastikan hijau/sukses.
4. Import lagi dengan `database/02_seed.sql` (perusahaan demo, departemen, jenis izin, hari libur).
Urutannya harus 01 lalu 02. Kalau error, jangan lanjut; salin pesannya.

## 2. Siapkan aplikasi
```
npm install
```
Salin `.env.example` menjadi `.env.local`. Bawaan XAMPP (user `root`, tanpa password) sudah cocok, jadi biasanya tidak perlu diubah.

## 3. Buat akun HR pertama
```
npm run db:hr -- emailkamu@contoh.com "Nama HR"
```
Lalu ketik kata sandi saat diminta (min. 8 karakter, huruf dan angka). Ini satu-satunya jalan menjadi HR; kode perusahaan hanya memberi role karyawan.

## 4. Buat kode / undangan untuk karyawan (sementara, sampai dashboard HR jadi)
```
npm run db:invite -- --uses 5 --days 7            # kode perusahaan, maks 5 pemakaian, 7 hari
npm run db:invite -- --email budi@contoh.com --days 3   # tautan undangan sekali pakai
```
Kode/tautan hanya ditampilkan sekali. Database menyimpan hash-nya saja.

## 5. Jalankan
```
npm run dev
```
Buka `http://localhost:3000`. Daftar karyawan di `/register` (pakai kode) atau lewat tautan `/invite/...`, lalu masuk di `/login`. HR masuk ke `/hr`.

Lebih cepat dan mendekati produksi: `npm run build` lalu `npm start`.

## Catatan keamanan
- Jangan pakai `root` tanpa password di server/hosting sungguhan. Buat user database khusus dengan password kuat, lalu isi `DB_USER`/`DB_PASSWORD`.
- `.env.local` jangan di-commit.
- Reset password lewat email belum ada (butuh layanan email); akan ditambahkan nanti.
- Yang sudah tersambung database: login, logout, registrasi, penjagaan role, dan data profil di Beranda/Profil. Pengajuan, riwayat, notifikasi, dan dashboard HR masih data contoh sampai tahap berikutnya.
