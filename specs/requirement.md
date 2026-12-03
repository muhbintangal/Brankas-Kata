# Requirements: Project Akhir Kriptografi (Aplikasi Web Cipher Klasik)

**Riwayat revisi**
- Revisi 1: versi awal. Enam cipher klasik, GUI web, input teks dan file, output dapat disalin atau diunduh.
- Revisi 2: pemilih cipher diubah dari dropdown menjadi kartu (F-04), dan ditambahkan tema terang dan gelap (NF-05).
- Revisi 3: F-29 menambahkan panel hitungan algoritma per karakter atau blok setelah operasi berhasil.

## 1. Tujuan
Aplikasi web sederhana untuk mengenkripsi dan mendekripsi pesan dengan enam cipher klasik. Aplikasi ini menjadi luaran Project Akhir mata kuliah Kriptografi, Prodi Informatika, Departemen Teknik Elektronika. Semua proses berjalan di browser tanpa server.

## 2. Pengguna
Satu pengguna lokal. Tidak ada login, tidak ada penyimpanan riwayat, dan tidak ada data yang dikirim ke server.

## 3. Lingkup
Termasuk:
- Vigenère standar (26 huruf)
- Auto-Key Vigenère (26 huruf)
- Extended Vigenère (256 karakter, bekerja pada byte)
- Playfair (26 huruf)
- Affine (26 huruf)
- Hill (26 huruf, matriks 2×2 atau 3×3)
- Input berupa teks ketikan atau file (teks maupun biner)
- Output tampil di layar, dapat disalin, dan dapat diunduh
- Visualisasi bantuan: tabel Playfair 5×5 dan matriks Hill

Tidak termasuk:
- Backend, database, dan akun
- Cipher di luar enam cipher di atas
- Kriptanalisis (memecahkan cipher tanpa kunci)
- Matriks Hill lebih dari 3×3
- Aplikasi mobile

## 4. Kebutuhan fungsional

### Input dan output
- **F-01** Pengguna dapat memasukkan pesan dengan mengetik di kolom teks atau mengunggah file.
- **F-02** File yang diunggah dapat berupa teks atau biner. Ukuran maksimal 5 MB.
- **F-03** Hasil enkripsi dan dekripsi tampil di kolom output, dapat disalin, dan dapat diunduh sebagai file.
- **F-04** Pengguna memilih salah satu dari enam cipher dengan menekan kartu cipher. Kartu yang terpilih ditandai secara visual dan melalui atribut `aria-pressed`.
- **F-05** Kolom kunci menyesuaikan dengan cipher yang dipilih (lihat F-17 sampai F-21).

### Aturan 26 huruf
- **F-06** Untuk cipher 26 huruf, input diubah menjadi huruf kapital A–Z. Angka, spasi, dan tanda baca dibuang dari plainteks dan cipherteks.
- **F-07** Untuk cipher 26 huruf, file biner ditolak dengan pesan "File biner tidak didukung untuk cipher 26 huruf. Gunakan file teks atau pilih Extended Vigenère." File biner adalah file yang mengandung byte NUL atau bukan UTF-8 yang valid.
- **F-08** Hasil dekripsi cipher 26 huruf berupa huruf kapital tanpa spasi dan tanda baca.

### Algoritma per cipher
- **F-09** Vigenère standar: kunci huruf A–Z diulang sepanjang pesan. Enkripsi C = (P + K) mod 26.
- **F-10** Auto-Key Vigenère: kunci awal diikuti oleh plainteks itu sendiri sebagai kunci berikutnya. Dekripsi memulihkan plainteks huruf demi huruf.
- **F-11** Extended Vigenère: bekerja pada byte 0–255. Kunci berupa teks yang diubah ke byte UTF-8. Enkripsi (P + K) mod 256, dekripsi (C − K) mod 256. Tidak ada karakter yang dibuang.
- **F-12** Playfair: matriks 5×5 dibuat dari kunci, dengan J digabung ke I. Pesan dipecah menjadi digraf. Huruf kembar dalam satu digraf disisipi X. Jika jumlah huruf ganjil, X ditambahkan di akhir.
- **F-13** Affine: enkripsi E(x) = (a·x + b) mod 26, dekripsi D(y) = a⁻¹·(y − b) mod 26.
- **F-14** Hill: matriks kunci berukuran n×n, dengan n = 2 atau 3. Pesan dibagi menjadi blok n huruf. Padding X ditambahkan jika panjang tidak kelipatan n. Dekripsi memakai matriks invers modulo 26.

### Kunci dan validasi
- **F-15** Kunci dimasukkan pengguna. Panjang kunci bebas, kecuali aturan cipher menetapkan lain.
- **F-16** Tombol Enkripsi dan Dekripsi tidak aktif sampai pesan dan kunci valid.
- **F-17** Vigenère standar dan Auto-Key: kunci dibersihkan dengan aturan F-06. Kunci kosong setelah dibersihkan ditolak.
- **F-18** Extended Vigenère: kunci minimal 1 karakter. Tidak ada pembersihan.
- **F-19** Playfair: kunci harus mengandung minimal 1 huruf A–Z. Huruf yang berulang hanya dipakai kemunculan pertama.
- **F-20** Affine: nilai a harus koprima dengan 26 (1, 3, 5, 7, 9, 11, 15, 17, 19, 21, 23, 25). Nilai b harus bilangan bulat 0 sampai 25. Input di luar aturan ditolak.
- **F-21** Hill: setiap sel matriks harus bilangan bulat 0 sampai 25. Determinan matriks harus koprima dengan 26. Matriks yang tidak memenuhi ditolak dengan pesan.
- **F-22** Kunci yang tidak valid menampilkan pesan error di bawah kolom kunci yang bersangkutan.

### Visualisasi (bantuan)
- **F-23** Saat Playfair dipilih dan kunci valid, tabel 5×5 ditampilkan.
- **F-24** Saat Hill dipilih, pengguna memilih ukuran 2×2 atau 3×3, lalu kotak matriks n×n ditampilkan.
- **F-25** Tabel dan matriks diperbarui setiap kali kunci berubah.

### Hasil dan lain-lain
- **F-26** Padding X pada Playfair dan Hill tidak dihapus otomatis dari hasil dekripsi. Sesuai aturan asli, X tetap terlihat.
- **F-27** Tombol Salin menyalin output ke clipboard. Tombol ini disembunyikan jika browser tidak mendukung clipboard.
- **F-28** Hasil enkripsi Extended Vigenère ditampilkan dalam bentuk heksadesimal dan dapat diunduh sebagai file `.bin`. Dekripsi Extended menerima file `.bin` atau string heksadesimal.
- **F-29** Setelah enkripsi atau dekripsi berhasil, pengguna dapat membuka panel "Lihat langkah" untuk melihat hitungan algoritma per karakter atau blok pada seluruh pesan. Panel dapat dibuka dan ditutup tanpa menjalankan ulang operasi.

## 5. Kebutuhan nonfungsional
- **NF-01** Berjalan di browser modern (Chrome, Edge, atau Firefox versi terbaru) melalui server statis lokal.
- **NF-02** Semua proses berjalan di sisi klien. Tidak ada data yang dikirim ke server.
- **NF-03** Enkripsi atau dekripsi file 1 MB selesai dalam 2 detik pada perangkat uji. Diukur dengan stopwatch dan dicatat di `task.md`.
- **NF-04** Seluruh teks antarmuka dalam bahasa Indonesia.
- **NF-05** Tampilan dapat dipakai pada lebar layar 1024 px dan 375 px tanpa scroll horizontal. Tersedia tema terang dan gelap. Tema mengikuti pengaturan sistem secara default dan dapat diganti dengan tombol di header. Setiap pasangan warna teks dan latar memenuhi kontras 4,5:1 di kedua tema.
- **NF-06** Seluruh pengujian otomatis dijalankan dengan `npm test`.

## 6. Aturan data
- Plainteks dan cipherteks cipher 26 huruf berupa string A–Z.
- Data Extended Vigenère berupa `Uint8Array`.
- Kunci dan pesan hanya ada di memori halaman. Tidak disimpan ke localStorage, cookie, atau server.

## 7. Alur utama

**Alur A: Enkripsi teks**
1. Pengguna memilih cipher.
2. Pengguna mengisi kunci. Jika valid, tombol aktif.
3. Pengguna mengetik pesan atau mengunggah file.
4. Pengguna menekan Enkripsi. Hasil tampil di kolom output.
5. Pengguna menyalin atau mengunduh hasil.

**Alur B: Dekripsi**
Sama dengan Alur A, tetapi tombol Dekripsi yang ditekan.

**Alur C: Unggah file**
1. Pengguna memilih file.
2. Jika cipher 26 huruf dan file biner, pesan F-07 tampil dan proses tidak berjalan.
3. Jika file valid, kolom input menampilkan nama dan ukuran file.

**Alur D: Melihat visualisasi**
1. Pengguna memilih Playfair atau Hill.
2. Pengguna mengisi kunci.
3. Tabel atau matriks tampil dan diperbarui setiap kunci berubah.

## 8. Keputusan final
- Stack: HTML, CSS, dan JavaScript murni. Tanpa framework dan tanpa backend.
- Pengujian: Vitest.
- Input file: unggah, hasil diunduh.
- File biner pada cipher 26 huruf: ditolak dengan pesan.
- Kunci tidak valid: pesan error, dan tombol proses tidak aktif.
- Hill: ukuran 2×2 atau 3×3.
- Visualisasi Playfair dan Hill tampil saat cipher dipilih.
- Padding X dibiarkan di hasil dekripsi.
- Output Extended Vigenère: heksadesimal.
- Pemilih cipher berupa kartu, bukan dropdown (F-04).
- Tema terang dan gelap. Tema mengikuti sistem, dengan tombol ganti tema di header. Pilihan tema tidak disimpan ke penyimpanan browser.

## 9. Risiko yang diterima
- **R-01** Cipher klasik tidak aman untuk melindungi data nyata. Aplikasi ini untuk tujuan akademik.
- **R-02** Kunci tidak disimpan. Jika pengguna lupa kunci, pesan tidak bisa dipulihkan.
- **R-03** Pada cipher 26 huruf, spasi dan tanda baca hilang. Hal ini dijelaskan di laporan.
- **R-04** Beberapa browser membatasi akses clipboard. Tombol Salin disembunyikan jika tidak didukung.
- **R-05** File besar membutuhkan memori browser. Ukuran dibatasi 5 MB.
