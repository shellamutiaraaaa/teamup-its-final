# TeamUp ITS

Demo lokal aplikasi pencarian tim dan pendaftaran kompetisi lintas departemen ITS. Data, jadwal, nama akun, dan tautan kompetisi merupakan ilustrasi. Gunakan data fiktif saat mencoba.

## Menjalankan

Buka TeamUp.code-workspace di VS Code. Pakai Node.js 24 dan npm. Di terminal pada folder TeamUp jalankan perintah berikut.

```sh
npm ci
npm start
```

Jika dependensi sudah terpasang cukup jalankan npm start. Buka http://127.0.0.1:5173 dan biarkan terminal aktif. Ctrl+C menghentikan kedua server. npm test menjalankan tes pada database terpisah di memori. npm run build memeriksa dan membuat hasil build React di frontend/dist.

## Alur demo

1. Gunakan akun Raffi Athar. Buka Business Case Competition, simpan dengan ikon penanda, lalu pilih Lihat detail. Tim Cakrawala memiliki dua anggota dari tiga slot.
2. Pilih Ajukan diri dan tulis keahlian. Cek Aktivitas Saya. Klik avatar kanan atas untuk beralih ke Nadia Putri, ketua Cakrawala.
3. Di Aktivitas Saya pilih Kelola anggota dan terima Raffi. Kuota penuh mengubah status menjadi Full. Pilih Daftarkan tim dan gunakan email simulasi tim@example.org.
4. Beralih ke BEM ITS, pilih Kelola Lomba dan Peserta. Periksa pendaftaran, verifikasi, lalu unduh CSV. Pengumuman muncul pada ikon lonceng.
5. Gunakan Admin TeamUp untuk memeriksa lomba Inovasi Maritim dan verifikasi Komunitas Inovasi. Perubahan isi lomba perlu dimoderasi ulang.
6. Untuk demo CRUD terpisah, buat tim baru di Cari Tim, buka Aktivitas Saya, edit kebutuhan lalu hapus tim sebelum menerima anggota. Coba masukkan kuota 9 untuk lomba maksimal tiga orang. Server akan menolak. Coba daftarkan tim satu orang ke lomba dengan minimal dua peserta.

Pada layar sempit buka navigasi lewat tombol menu kiri atas. Jika membuka dua tab, ganti akun di salah satunya. Buka ulang menu untuk mengambil data terbaru. Tanggal dihitung dalam WIB. Data tersimpan setelah restart. Untuk data contoh baru, hentikan server lalu pindahkan backend/teamup.db ke lokasi cadangan dan jalankan npm start.

## Struktur aplikasi

- frontend/src/App.jsx memuat halaman React, formulir, filter, ekspor CSV dan fetch.
- frontend/src/Art.jsx dan style.css memuat ikon, ilustrasi dan tata letak.
- start.mjs menjalankan Vite pada 5173 dan Express pada 3000. Vite meneruskan /api ke Express.
- backend/database.mjs membuat SQLite, relasi dan data awal. Lihat [ERD](ERD.svg).
- backend/server.mjs memproses GET /api/state, POST /api/teams, PUT dan DELETE /api/teams/:id. Pengajuan dan undangan memakai /api/applications. Pendaftaran memakai /api/registrations. Semua perubahan diproses dalam transaksi.
- backend/test.mjs menguji alur dan penolakan pada fungsi yang dipakai endpoint.

## Batas demo

Pemilih akun mengirim X-Demo-User. Siapa pun yang mengakses demo dapat memilih peran admin. Aplikasi hanya mendengarkan di loopback. Jangan publikasikan sebelum menambahkan autentikasi dan otorisasi berbasis sesi. Tautan eksternal tidak mengirim data pendaftaran otomatis. Tim yang sudah didaftarkan dikunci agar daftar peserta konsisten. Status Perlu revisi merupakan penanda untuk tindak lanjut penyelenggara.

Untuk penyerahan kuliah, tim tetap perlu melakukan wawancara minimal lima calon pengguna, menyiapkan kajian bisnis dan TCO, mencatat kontribusi asli di Git serta berlatih menjelaskan dan mengubah kode masing-masing.
