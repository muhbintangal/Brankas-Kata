# Tasks: Project Akhir Kriptografi (Aplikasi Web Cipher Klasik)

Kerjakan satu tugas per sesi chat. Sebelum mulai, baca bagian yang disebut di kolom "Acuan". Setelah selesai, centang kotak dan isi catatan hasil.

Format: `[ ]` belum, `[x]` selesai, `[?]` menunggu uji manual oleh pengguna.

Batas pengumpulan: **30 Desember 2026**.

**Riwayat revisi**
- Revisi 1: Fase 0 sampai 6.
- Revisi 2: T-10 memakai kartu cipher dan tema terang dan gelap.

## Fase 0: Persiapan (target 4 Des)

- [x] **T-00 Struktur folder dan halaman awal**
  - Acuan: `design.md` bagian 1
  - Selesai jika: semua folder di bagian 1 ada. `index.html` terbuka lewat server lokal dan tidak ada error di console.
  - Catatan hasil: Struktur folder `css/`, `js/math/`, `js/ciphers/`, dan `test/` dibuat. Halaman awal Indonesia dibuat di `index.html` dengan gaya responsif dan token tema terang/gelap. Terverifikasi lewat server lokal (HTTP 200); browser menampilkan halaman tanpa error console.

- [x] **T-01 Pasang Vitest**
  - Acuan: `design.md` bagian 2, `requirement.md` NF-06
  - Selesai jika: `npm install` dan `npm test` berjalan, dengan satu tes sanity yang lulus.
  - Catatan hasil: Vitest 4.1.12 terpasang sebagai dev dependency. `npm install` selesai tanpa temuan kerentanan, dan `npm test` lulus (1 file, 1 tes). `node_modules/` ditambahkan ke `.gitignore`.

- [x] **T-02 Utilitas dan matematika**
  - Acuan: `design.md` bagian 3 dan 6, `requirement.md` F-06
  - Selesai jika: `normalizeAZ`, `mod`, `gcd`, `modInverse`, `determinantMod26`, dan `matrixInverseMod26` lulus unit test. Matriks singular menghasilkan `null`.
  - Catatan hasil: `normalizeAZ` dan fungsi matematika modular untuk matriks 2×2/3×3 diimplementasikan. Tes mencakup normalisasi, modulo negatif, gcd, invers modular, determinan, invers matriks, serta matriks singular (menghasilkan `null`). `npm test` lulus: 3 file, 13 tes.

## Fase 1: Cipher 26 huruf dasar (target 7 Des)

- [x] **T-03 Vigenère standar**
  - Acuan: `requirement.md` F-09, F-17, `design.md` bagian 5 dan 10
  - Selesai jika: test vector `LEMON` lulus. Dekripsi kembali ke `ATTACKATDAWN`. Angka dan spasi di pesan dibuang.
  - Catatan hasil: Test vector `ATTACKATDAWN`/`LEMON` lulus, round-trip kembali, dan input non-A–Z dibuang. Dicakup di `test/vigenere.test.js`.

- [x] **T-04 Auto-Key Vigenère**
  - Acuan: `requirement.md` F-10, F-17, `design.md` bagian 5 dan 10
  - Selesai jika: test vector `QUEENLY` lulus. Round-trip enkripsi dan dekripsi lulus.
  - Catatan hasil: Test vector `ATTACKATDAWN`/`QUEENLY` dan round-trip lulus di `test/autokey-vigenere.test.js`.

- [x] **T-05 Affine**
  - Acuan: `requirement.md` F-13, F-20, `design.md` bagian 10
  - Selesai jika: test vector `IHHWVCSWFRCP` lulus. a=2 ditolak. a=5 diterima. Dekripsi kembali.
  - Catatan hasil: Test vector `AFFINECIPHER`/a=5,b=8, round-trip, dan penolakan a=2 lulus di unit test; hasil GUI juga diverifikasi di browser.

## Fase 2: Cipher lanjutan (target 14 Des)

- [x] **T-06 Hill**
  - Acuan: `requirement.md` F-14, F-21, `design.md` bagian 5 dan 10
  - Selesai jika: test vector `ACT` dengan `GYBNQKURP` menghasilkan `POH`. Matriks singular ditolak. Round-trip lulus. Padding X tetap ada saat dekripsi.
  - Catatan hasil: Vector `POH`, round-trip, padding `X`, dan matriks singular lulus di unit test; proses GUI `ACT` menghasilkan `POH`.

- [x] **T-07 Playfair**
  - Acuan: `requirement.md` F-12, F-19, F-26, `design.md` bagian 5 dan 10
  - Selesai jika: huruf kembar disisipi X, panjang ganjil ditambah X, J diubah ke I. Tiga kasus pasangan lulus test. Round-trip lulus.
  - Catatan hasil: Sisipan/padding `X`, penggabungan J→I, tiga aturan pasangan, vector `INSTRUMENTS`, dan round-trip dengan padding tetap lulus.

- [x] **T-08 Extended Vigenère**
  - Acuan: `requirement.md` F-11, F-18, F-28, `design.md` bagian 3 dan 5
  - Selesai jika: round-trip lulus untuk teks Unicode dan seluruh byte 0–255. Konversi hex dua arah lulus. Hex tidak valid ditolak.
  - Catatan hasil: Round-trip teks Unicode dan byte 0–255, konversi heksadesimal, serta penolakan hex tidak valid lulus di unit test.

## Fase 3: Antarmuka dasar (target 18 Des)

- [x] **T-09 Registri cipher**
  - Acuan: `design.md` bagian 4
  - Selesai jika: `ciphers/index.js` berisi enam cipher. Setiap entri memiliki `validateKey`, `encrypt`, `decrypt`, dan `keyFields`.
  - Catatan hasil: Registri enam cipher tersedia dan diperiksa lewat `test/ciphers-index.test.js`.

- [x] **T-10 Layout dan pilihan cipher**
  - Acuan: `requirement.md` F-04, F-05, NF-04, NF-05, `design.md` bagian 9
  - Selesai jika: enam kartu cipher tampil dan kartu terpilih ditandai `aria-pressed`. Kolom kunci berubah sesuai pilihan. Tata letak sesuai layar 1024 px dan 375 px, dengan tema terang dan gelap (`design.md` bagian 9).
  - Catatan hasil: Enam kartu dan kolom kunci dinamis tampil; kartu terpilih memakai `aria-pressed`. Revisi atas permintaan pengguna menambahkan gradasi kartu yang lembut, sudut lebih membulat, tipografi sans-serif Trebuchet/Segoe UI, dan ikon tema aksesibel.

- [x] **T-11 Input teks, output, dan tombol proses**
  - Acuan: `requirement.md` F-01, F-03, F-16, Alur A dan B
  - Selesai jika: Enkripsi dan Dekripsi aktif hanya jika pesan dan kunci valid. Hasil tampil di output.
  - Catatan hasil: Validasi mengatur tombol proses; hasil enkripsi/dekripsi tampil, dikelompokkan per lima huruf untuk cipher 26 huruf, dan fokus berpindah ke hasil.

- [x] **T-12 Validasi kunci di GUI**
  - Acuan: `requirement.md` F-22, `design.md` bagian 7
  - Selesai jika: setiap pelanggaran di tabel validasi menampilkan pesan yang tepat di bawah field terkait.
  - Catatan hasil: Pesan error spesifik field tampil dengan `role="alert"`; validasi Affine dan matriks singular diverifikasi di browser.

## Fase 4: Input file dan unduh (target 21 Des)

- [x] **T-13 Unggah file**
  - Acuan: `requirement.md` F-02, F-07, Alur C, `design.md` bagian 3
  - Selesai jika: file teks diproses. File biner untuk cipher 26 huruf ditolak dengan pesan. File lebih dari 5 MB ditolak.
  - Catatan hasil: File teks diproses; berkas biner untuk cipher 26 huruf dan ukuran >5 MB ditolak dengan pesan spesifikasi. Extended menerima byte biner.

- [?] **T-14 Unduh dan salin**
  - Acuan: `requirement.md` F-03, F-27, F-28, R-04, `design.md` bagian 8
  - Selesai jika: unduh `.txt` untuk cipher 26 huruf dan `.bin` untuk Extended berfungsi. Tombol Salin menyalin output. Tombol disembunyikan jika clipboard tidak didukung.
  - Catatan hasil: Tombol Salin teruji dengan clipboard uji terisolasi. Pemicu unduh `.txt`/`.bin` tersedia, tetapi browser pengujian tidak mengembalikan event unduhan; perlu verifikasi unduhan manual.

## Fase 5: Visualisasi (target 23 Des)

- [x] **T-15 Tabel Playfair 5×5**
  - Acuan: `requirement.md` F-23, F-25, Alur D, `design.md` bagian 9
  - Selesai jika: tabel tampil saat kunci valid dan diperbarui setiap kunci berubah. J ditampilkan sebagai I dengan catatan.
  - Catatan hasil: Tabel 25 ubin tampil dan berubah mengikuti kunci; ubin I diberi label bahwa J digabung ke I.

- [x] **T-16 Matriks Hill**
  - Acuan: `requirement.md` F-24, F-25, Alur D
  - Selesai jika: pilihan 2×2 dan 3×3 berfungsi. Matriks diperbarui setiap sel berubah. Matriks singular menampilkan pesan error.
  - Catatan hasil: Ukuran 2×2/3×3 dan input sel dinamis tersedia; perubahan memperbarui validasi dan matriks singular menampilkan pesan error.

## Fase 6: Pengujian, dokumentasi, dan penyerahan (target 26 hingga 29 Des)

- [x] **T-17 Jalankan seluruh tes otomatis**
  - Acuan: `requirement.md` NF-06, `design.md` bagian 10
  - Selesai jika: `npm test` lulus seluruhnya.
  - Catatan hasil: `npm test` lulus: 10 file, 30 tes.

- [?] **T-18 Uji manual enam cipher**
  - Acuan: `requirement.md` bagian 4, luaran 3 dan 4 pada pedoman tugas
  - Selesai jika: untuk setiap cipher tercatat enkripsi dan dekripsi, hasilnya sesuai, dan screenshot tersimpan. Status `[?]` sampai pengguna memverifikasi.
  - Catatan hasil: Test otomatis keenam cipher lulus dan beberapa alur UI diverifikasi di browser. Menunggu verifikasi manual pengguna serta screenshot enkripsi/dekripsi keenam cipher.

- [x] **T-19 Uji responsif dan kontras**
  - Acuan: `requirement.md` NF-05
  - Selesai jika: tampilan utuh di lebar 1024 px dan 375 px. Tidak ada scroll horizontal. Kontras teks memadai.
  - Catatan hasil: Browser tidak menunjukkan overflow horizontal pada 1024 px atau 375 px. Rasio kontras terukur pada tema terang/gelap; pasangan teks utama, teks sekunder, error, tombol, dan sorotan semuanya ≥4,5:1.

- [x] **T-20 Uji kinerja file 1 MB**
  - Acuan: `requirement.md` NF-03
  - Selesai jika: enkripsi dan dekripsi file 1 MB selesai dalam 2 detik. Waktu dicatat di kolom ini.
  - Catatan hasil: Uji browser pada 1 MiB byte: enkripsi beserta hex 454,6 ms; dekripsi 164,4 ms; round-trip lulus. Hasil bergantung pada perangkat/browser pengujian.

- [x] **T-21 Rapikan kode dan README**
  - Acuan: `design.md` bagian 1
  - Selesai jika: tidak ada `console.log` atau TODO tersisa tanpa penjelasan. README berisi cara menjalankan server lokal dan cara `npm test`.
  - Catatan hasil: README menjelaskan server lokal dan `npm test`. Tidak ditemukan `console.log` atau TODO pada kode aplikasi dan tes.

- [ ] **T-22 Laporan BAB I sampai V**
  - Acuan: sistematika laporan pada pedoman tugas, `design.md` bagian 11
  - Selesai jika: setiap bab memiliki draf. BAB IV memuat tabel uji dan screenshot enkripsi dan dekripsi setiap cipher.
  - Catatan hasil: Belum dikerjakan; pedoman laporan dan screenshot BAB IV belum tersedia.

- [ ] **T-23 Video demo 5 sampai 10 menit**
  - Acuan: luaran 6 pada pedoman tugas
  - Selesai jika: video direkam dan memperlihatkan keenam cipher, enkripsi, dekripsi, dan visualisasi.
  - Catatan hasil: Memerlukan perekaman video dan demo langsung oleh pengguna.

- [x] **T-24 Langkah algoritma**
  - Acuan: `requirement.md` F-29, `design.md` bagian 4 dan 9.3
  - Selesai jika: tombol "Lihat langkah" muncul setelah operasi dan panel menampilkan hitungan per karakter/blok untuk keenam cipher. Panel dapat dibuka/tutup tanpa memproses ulang pesan.
  - Catatan hasil: Setiap cipher menyediakan generator langkah; panel menampilkan rumus per karakter, byte, digraf, atau baris matriks dan hanya dibuat saat pertama dibuka. Rendering dilakukan bertahap tanpa membatasi jumlah langkah. Tes unit seluruh langkah lulus (10 file, 36 tes); alur buka/tutup panel diverifikasi di browser.
