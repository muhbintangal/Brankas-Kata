# Kriptografi Klasik

Aplikasi web sisi-klien untuk mempelajari enam cipher klasik: Vigenère standar,
Auto-Key Vigenère, Extended Vigenère, Playfair, Affine, dan Hill. Aplikasi ini
untuk tujuan akademik; cipher klasik tidak cocok untuk melindungi data nyata.

## Menjalankan aplikasi

Pastikan Node.js dan npm tersedia, lalu dari folder project jalankan:

```powershell
npm install
python -m http.server 8000
```

Buka `http://localhost:8000` di browser. Alternatifnya, gunakan ekstensi VS Code
Live Server. Modul JavaScript harus dibuka melalui server lokal, bukan `file://`.

Semua pemrosesan berlangsung di browser. Pesan dan kunci tidak dikirim ke server
dan tidak disimpan setelah halaman ditutup.

## Menguji

```powershell
npm test
```

Tes otomatis menggunakan Vitest dan meliputi fungsi matematika, normalisasi teks,
enam algoritma cipher, validasi kunci, serta konversi byte dan heksadesimal.
