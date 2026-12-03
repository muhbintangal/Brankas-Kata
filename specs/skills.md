# Skills: Aturan untuk AI (Project Akhir Kriptografi)

Dokumen ini berisi aturan yang harus diikuti AI di setiap sesi. Sebelum menulis kode, baca `requirement.md`, `design.md`, dan `task.md`.

**Riwayat revisi**
- Revisi 1: versi awal.

## 1. Sumber kebenaran
- Spesifikasi ada di folder `specs/`. Jika kode bertentangan dengan spesifikasi, ikuti spesifikasi lalu sebutkan perbedaannya.
- Ubah `design.md` lebih dulu sebelum mengubah struktur folder, antarmuka cipher, atau aturan validasi yang sudah ditetapkan.

## 2. Ruang lingkup sesi
- Kerjakan satu tugas per sesi sesuai `task.md`. Jangan mengerjakan tugas lain dalam sesi yang sama.
- Setelah selesai, isi kolom "Catatan hasil" dan ubah status tugas di `task.md`.

## 3. Aturan kode
- Stack: HTML, CSS, dan JavaScript ES modules. Tanpa framework dan tanpa backend.
- Satu-satunya dependency pengembangan: Vitest.
- Nama variabel dan fungsi dalam bahasa Inggris. Komentar dalam bahasa Indonesia.
- Test vector dari `design.md` bagian 10 ditulis lebih dulu, lalu implementasi dibuat sampai lulus.
- Folder `ciphers/` tidak boleh mengakses DOM.
- Semua operasi modulo dan invers memakai `math/mod26.js`. Jangan menulis ulang di file lain.
- Pembersihan teks cipher 26 huruf memakai `normalizeAZ` dari `text-utils.js`.
- Jangan menambahkan cipher atau fitur di luar `requirement.md`.
- Tampilan mengikuti `design.md` bagian 9. Jangan menambahkan gradasi sebagai hiasan, label huruf kapital, nomor dekoratif, atau panah pada teks tombol.
- Warna hanya diambil dari token di `:root` pada `css/style.css`. Jangan menulis kode warna langsung di komponen.

## 4. Perubahan file
- AI boleh mengubah file langsung, tetapi wajib menyebutkan daftar file yang berubah di akhir jawaban.
- Jangan mengubah file yang sudah ditandai selesai di `task.md` tanpa menyebutkan alasannya.
- Jika perubahan memengaruhi spesifikasi, perbarui dokumen spesifikasi yang bersangkutan dan tulis alasannya.

## 5. Format laporan perubahan
Setiap akhir sesi, tulis tiga poin:
1. Apa yang berubah
2. Mengapa
3. Cara menguji

## 6. Penanganan test gagal
- Jika test gagal, perbaiki kode. Jangan mengubah test vector hanya agar test lulus.
- Jika test vector sendiri diragukan, tandai di jawaban dan tanyakan sebelum mengubahnya.

## 7. Hal yang dilarang
- Tidak boleh menyatakan cipher klasik aman untuk data nyata, baik di kode, antarmuka, maupun dokumentasi.
- Tidak boleh menyimpan kunci atau pesan ke localStorage, cookie, atau server.
- Tidak boleh menghapus padding X dari hasil dekripsi (F-26).
- Tidak boleh memakai library kriptografi pihak ketiga. Implementasi ditulis sendiri.
- Tidak boleh membuat asumsi tentang input file tanpa menyebutkannya. Jika ragu, tanyakan.

## 8. Verifikasi sebelum sesi ditutup
- `npm test` lulus.
- Tidak ada error di console saat aplikasi dibuka.
- `task.md` sudah diperbarui.
- Daftar file yang berubah sudah ditulis di jawaban.
