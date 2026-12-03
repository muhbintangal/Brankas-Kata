# Design: Project Akhir Kriptografi (Aplikasi Web Cipher Klasik)

Dokumen ini menjelaskan struktur folder, modul, antarmuka fungsi cipher, dan aturan validasi. Kode harus mengikuti bagian ini. Jika perlu mengubah sesuatu, perbarui dokumen ini dulu sebelum mengubah kode.

**Riwayat revisi**
- Revisi 1: versi awal.
- Revisi 2: bagian 9 (tampilan) ditulis ulang dengan kartu pilihan cipher, palet terang dan gelap, dan ubin huruf. Alur antarmuka (bagian 8) disesuaikan.
- Revisi 3: seluruh tipografi memakai sans-serif; kontrol tema memakai ikon dengan nama aksesibel.
- Revisi 4: kartu memakai gradasi mint lembut, sudut lebih membulat, dan font sans-serif yang lebih ramah mengikuti referensi visual.
- Revisi 5: hasil operasi menyediakan panel langkah algoritma per karakter atau blok.

## 1. Struktur folder

```
kriptografi-web/
├── specs/
│   ├── requirement.md
│   ├── design.md
│   ├── task.md
│   └── skills.md
├── index.html
├── css/
│   └── style.css
├── js/
│   ├── main.js                    titik masuk, menghubungkan GUI dengan cipher
│   ├── ui.js                      render kolom kunci, output, visualisasi, dan pesan error
│   ├── io.js                      baca file, unduh hasil, salin ke clipboard
│   ├── text-utils.js              normalisasi A–Z, konversi string, byte, dan hex
│   ├── math/
│   │   └── mod26.js               mod, gcd, invers modular, determinan, invers matriks
│   └── ciphers/
│       ├── index.js               registri enam cipher
│       ├── vigenere.js
│       ├── autokey-vigenere.js
│       ├── extended-vigenere.js
│       ├── playfair.js
│       ├── affine.js
│       └── hill.js
├── test/
│   ├── text-utils.test.js
│   ├── mod26.test.js
│   ├── vigenere.test.js
│   ├── autokey-vigenere.test.js
│   ├── extended-vigenere.test.js
│   ├── playfair.test.js
│   ├── affine.test.js
│   └── hill.test.js
├── package.json                   hanya untuk Vitest
└── README.md
```

Aturan folder:
- `ciphers/` tidak mengakses DOM.
- `ui.js` dan `io.js` tidak berisi logika cipher.
- `math/` dan `text-utils.js` tidak memiliki efek samping.
- Hanya `main.js` yang menghubungkan GUI dengan `ciphers/index.js`.

Catatan penting: modul ES (`type="module"`) tidak dapat dimuat dari `file://` di Chrome. Jalankan aplikasi dengan server statis lokal, misalnya `npx serve .` atau ekstensi Live Server.

## 2. Teknologi

| Bagian | Pilihan |
|---|---|
| Markup | HTML5 |
| Gaya | CSS biasa, tanpa framework |
| Logika | JavaScript ES modules |
| Pengujian | Vitest (dev dependency) |
| Menjalankan | Server statis lokal |

## 3. Konvensi data

- **`normalizeAZ(teks)`**: ubah ke huruf kapital, lalu buang semua karakter selain A–Z. Dipakai untuk plainteks, cipherteks, dan kunci cipher 26 huruf.
- **Extended Vigenère**: teks diubah ke `Uint8Array` dengan `TextEncoder` (UTF-8). Hasil byte ditampilkan sebagai heksadesimal dengan `bytesToHex`.
- **`hexToBytes(hex)`**: validasi panjang genap dan karakter 0–9, a–f. Gagal jika tidak valid.
- **`isTextBytes(bytes)`**: mengembalikan `true` jika tidak ada byte 0x00 dan `TextDecoder` dengan `fatal: true` berhasil. Dipakai untuk mendeteksi file biner (F-07).

## 4. Antarmuka cipher

Setiap cipher di `ciphers/` mengekspor objek dengan bentuk yang sama:

```js
{
  id: 'vigenere',
  label: 'Vigenère Standar (26 huruf)',
  alphabet: 26,                         // 26 atau 256
  keyFields: [{ name: 'key', label: 'Kunci', type: 'text' }],
  validateKey(rawKey) → { ok: true, key } | { ok: false, message },
  encrypt(input, key) → string (alphabet 26) | Uint8Array (alphabet 256),
  decrypt(input, key) → string (alphabet 26) | Uint8Array (alphabet 256),
  steps(input, key, mode) → iterable<string>,
}
```

Aturan antarmuka:
- `rawKey` adalah objek dengan nilai dari setiap `keyFields`, dalam bentuk string.
- `validateKey` harus dipanggil sebelum `encrypt` atau `decrypt`. `key` yang dikembalikan sudah dalam bentuk siap pakai.
- `encrypt` dan `decrypt` tidak menerima kunci mentah dari GUI.
- `steps` menghasilkan rincian hitungan satu karakter atau blok per item dan tidak mengakses DOM.
- Untuk cipher 26 huruf, `input` sudah dinormalisasi oleh pemanggil (`main.js`) dengan `normalizeAZ`. Fungsi cipher tetap aman jika menerima input mentah.
- Error saat proses ditangkap dan ditampilkan sebagai pesan. Error tidak dibiarkan membeku halaman.

Nilai `keyFields` per cipher:

| Cipher | Field kunci |
|---|---|
| Vigenère, Auto-Key, Playfair | `key` (teks) |
| Extended Vigenère | `key` (teks) |
| Affine | `a` (angka), `b` (angka) |
| Hill | `n` (pilihan 2 atau 3), lalu `sel` berupa matriks n×n |

## 5. Detail algoritma

- **Vigenère** (`vigenere.js`): `shift = key[i % m]`, `C = (P + shift) mod 26`. Dekripsi memakai `(C − shift) mod 26`.
- **Auto-Key** (`autokey-vigenere.js`): aliran kunci `K` = kunci awal, lalu plainteks. Enkripsi `C[i] = (P[i] + K[i]) mod 26`. Dekripsi `P[i] = (C[i] − K[i]) mod 26`, dengan `K[i] = P[i − m]` untuk `i ≥ m`.
- **Extended Vigenère** (`extended-vigenere.js`): `C = (P + key[i % m]) mod 256`. Dekripsi `((C − k) mod 256 + 256) mod 256`.
- **Playfair** (`playfair.js`):
  - Susun matriks: huruf kunci (J→I, tanpa duplikat), dilanjutkan alfabet tanpa J.
  - Persiapan pesan: pecah digraf. Jika kedua huruf sama, sisipkan X setelah huruf pertama. Jika jumlah ganjil, tambahkan X di akhir.
  - Aturan pasangan: sebaris, geser ke kanan (enkripsi) atau kiri (dekripsi). Sekolom, geser ke bawah atau ke atas. Persegi panjang, tukar kolom.
- **Affine** (`affine.js`): `C = (a·P + b) mod 26`. Dekripsi `P = a⁻¹·(C − b) mod 26`. `a⁻¹` dihitung dengan `modInverse`.
- **Hill** (`hill.js`): `C = K·P mod 26` per blok. Dekripsi memakai `K⁻¹ mod 26` dari `matrixInverseMod26`. Pesan diberi padding X hingga kelipatan n.

## 6. Fungsi `math/mod26.js`

- `mod(a, m)`: hasil selalu non-negatif.
- `gcd(a, b)`.
- `modInverse(a, m = 26)`: mengembalikan `null` jika tidak ada invers.
- `determinantMod26(matrix)`: mendukung matriks 2×2 dan 3×3.
- `matrixInverseMod26(matrix)`: mengembalikan `null` jika singular.
- `VALID_AFFINE_A`: daftar nilai a yang koprima dengan 26.

## 7. Aturan validasi

| Kondisi | Pesan |
|---|---|
| Pesan kosong (teks dan file) | "Pesan wajib diisi" |
| Kunci kosong | "Kunci wajib diisi" |
| Vigenère atau Auto-Key: kunci kosong setelah dibersihkan | "Kunci harus mengandung huruf A–Z" |
| Playfair: kunci tanpa huruf | "Kunci harus mengandung huruf A–Z" |
| Pesan 26 huruf kosong setelah dibersihkan | "Pesan tidak mengandung huruf A–Z" |
| Affine: a tidak koprima dengan 26 | "Nilai a harus koprima dengan 26 (contoh: 1, 3, 5, 7, 9, 11, 15, 17, 19, 21, 23, 25)" |
| Affine: b di luar 0–25 atau bukan bilangan bulat | "b harus bilangan bulat 0 sampai 25" |
| Hill: sel bukan bilangan bulat atau di luar 0–25 | "Setiap sel matriks harus bilangan bulat 0 sampai 25" |
| Hill: determinan tidak koprima dengan 26 | "Matriks tidak invertibel (determinan tidak koprima dengan 26)" |
| File biner untuk cipher 26 huruf | "File biner tidak didukung untuk cipher 26 huruf. Gunakan file teks atau pilih Extended Vigenère." |
| File lebih dari 5 MB | "Ukuran file maksimal 5 MB" |
| Dekripsi Extended: heksadesimal tidak valid | "Format heksadesimal tidak valid" |

## 8. Alur antarmuka

1. Pengguna menekan kartu cipher. `ui.js` menandai kartu terpilih (`aria-pressed`), lalu merender ulang kolom kunci dan panel visualisasi.
2. Setiap perubahan kunci memicu `validateKey`. Pesan error diperbarui, dan status tombol diatur.
3. Pengguna menekan Enkripsi atau Dekripsi. `main.js` mengambil input, menormalisasi jika cipher 26 huruf, lalu memanggil `encrypt` atau `decrypt`.
4. Hasil dikirim ke `ui.js` untuk ditampilkan.
5. Unduh memakai `io.js`:
   - Cipher 26 huruf: `hasil_<cipher>_<mode>.txt`
   - Extended Vigenère: `hasil_<cipher>_<mode>.bin`

## 9. Tampilan dan tata letak

Arah desain: meja kerja yang tenang dan tidak kaku. Suasananya mengikuti referensi visual: latar mint lembut, gradasi tipis pada kartu, sudut membulat, dan font sans-serif yang ramah. Gradasi dipakai sebagai kedalaman permukaan, bukan hiasan di setiap elemen.

### 9.1 Palet

Semua warna disimpan sebagai variabel CSS di `:root` pada `css/style.css`. Komponen tidak boleh menulis kode warna langsung.

| Token | Terang | Gelap | Fungsi |
|---|---|---|---|
| `--bg` | `#E6F2EE` | `#0F1F1E` | latar halaman |
| `--surface` | `#FFFFFF` | `#172B29` | kartu |
| `--text` | `#163B39` | `#E3F1EE` | teks utama |
| `--primary` | `#1F6F68` | `#5FC4B8` | tombol utama, kartu terpilih, fokus |
| `--on-primary` | `#FFFFFF` | `#0F1F1E` | teks di atas tombol utama |
| `--highlight-bg` | `#F3C969` | `#5C4A1A` | sorotan: J menjadi I, padding X, sel yang baru berubah |
| `--highlight-text` | `#163B39` | `#F6E3B0` | teks di atas sorotan |
| `--error` | `#B4493D` | `#F08A7E` | pesan error, selalu disertai ikon dan teks |
| `--card-gradient` | putih ke mint pucat | hijau tua ke teal gelap | permukaan kartu |
| `--selected-gradient` | teal transparan bertingkat | teal transparan bertingkat | kartu cipher terpilih |

Mode gelap tidak memakai hitam murni. Kartu dibuat sedikit lebih terang dari latar agar hierarki tetap terlihat. Setiap pasangan teks dan latar diuji kontrasnya 4,5:1 sebelum dipakai (T-19).

### 9.2 Huruf

- Seluruh teks memakai keluarga sans-serif ramah: `"Trebuchet MS"`, `"Segoe UI"`, `Arial`, lalu fallback sans-serif.
- Hasil cipher memakai sans-serif dengan jarak huruf 0,2 em dan dikelompokkan per lima huruf, seperti cara sandi klasik ditulis.
- Judul menggunakan bobot tebal dan sedikit jarak huruf negatif; seluruh teks tetap sans-serif.
- Skala: 16 px untuk isi, 14 px untuk keterangan, 20 px untuk subjudul, dan 28 px untuk judul. Panjang baris dijaga di bawah 80 karakter.

### 9.3 Komponen

- **Kartu cipher**: enam kartu dalam grid 3 kolom (lebar 768 px ke atas) atau 2 kolom (di bawah 768 px). Tiap kartu berisi nama cipher dan satu baris keterangan. Kartu memakai gradasi `--card-gradient` dan sudut membulat. Kartu terpilih memakai `aria-pressed="true"`, border 2 px `--primary`, dan gradasi `--selected-gradient`.
- **Langkah**: "1 Kunci", "2 Pesan", "3 Hasil". Ini hanya penanda posisi, bukan navigasi, karena alurnya memang berurutan.
- **Kartu Kunci dan Pesan** (kiri) dan **kartu Hasil** (kanan). Kartu memakai gradasi `--card-gradient`, sudut membulat, dan bayangan lembut. Kartu Hasil memuat teks hasil serta tombol Salin dan Unduh.
- **Langkah algoritma**: setelah hasil tersedia, tombol "Lihat langkah" membuka/tutup panel di bawah hasil. Panel menampilkan tahapan dan hitungan per karakter atau blok untuk seluruh input; langkah dihasilkan hanya saat panel pertama kali dibuka dan ditambahkan bertahap agar halaman tetap responsif untuk input besar.
- **Tombol Enkripsi dan Dekripsi**: tinggi 48 px. Di bawah tiap tombol ada keterangan: "Ubah pesan jadi sandi" dan "Kembalikan sandi jadi pesan". Teks tombol tidak memakai panah.
- **Ubin huruf**: matriks Playfair 5×5 dan matriks Hill n×n ditampilkan sebagai ubin. Sel 48 px dengan huruf sans-serif tebal 20 px. Sel yang baru berubah disorot `--highlight-bg` selama 600 ms. Efek ini dimatikan jika pengguna mengaktifkan "kurangi gerak".
- **Pesan error**: diletakkan di bawah field yang bersangkutan, dengan ikon dan teks, serta `role="alert"`.
- **Fokus keyboard**: outline 3 px `--primary` dengan jarak 2 px dari elemen.

### 9.4 Tata letak

```
Kriptografi Klasik                                  [ikon tema]

Pilih cara sandi
┌──────────┐ ┌──────────┐ ┌──────────┐
│ Vigenère │ │ Auto-Key │ │ Extended │
└──────────┘ └──────────┘ └──────────┘
┌──────────┐ ┌──────────┐ ┌──────────┐
│ Playfair │ │  Affine  │ │   Hill   │
└──────────┘ └──────────┘ └──────────┘

1 Kunci      2 Pesan      3 Hasil

┌────────────────────────┐ ┌────────────────────────┐
│ Kunci [______________] │ │ LXFOP VEFRN HR         │
│ Kunci sah              │ │                        │
│ [ubin huruf Playfair]  │ │ [Salin]    [Unduh]     │
├────────────────────────┤ └────────────────────────┘
│ Pesan [ketik di sini]  │
│ atau [Pilih file]      │
│ [Enkripsi] [Dekripsi]  │
└────────────────────────┘
```

- Layar 1024 px ke atas: kartu Kunci dan Pesan di kiri (sekitar 60%), kartu Hasil di kanan (sekitar 40%).
- Layar di bawah 768 px: satu kolom, dengan urutan kartu cipher, kunci, pesan, tombol, lalu hasil.
- Setelah hasil muncul, fokus pindah ke kartu Hasil dan hasil diumumkan dengan `aria-live="polite"`.

### 9.5 Tema

- Tema mengikuti `prefers-color-scheme` secara default.
- Tombol ikon di header mengganti tema terang dan gelap; nama aksesibelnya menjelaskan tema tujuan.
- Pilihan tema tidak disimpan ke localStorage. Halaman kembali mengikuti pengaturan sistem saat dimuat ulang.

### 9.6 Prinsip

1. **Satu elemen yang diingat: ubin huruf.** Ubin adalah bagian paling khas aplikasi ini. Elemen lain dibuat tenang agar ubin terlihat.
2. **Label memakai bahasa biasa.** Contoh: "Ubah pesan jadi sandi", bukan hanya "Enkripsi" tanpa penjelasan.
3. **Error langsung menjelaskan apa yang harus diubah.** Contoh: "Matriks tidak bisa dibalik. Ubah salah satu angka." Tanpa kata maaf.
4. **Gerak hanya saat hasil muncul.** Satu transisi halus pada kartu Hasil. Tidak ada animasi di setiap kartu.
5. **Kualitas dasar.** Target sentuh 48 px, fokus keyboard terlihat, kontras 4,5:1, dan tata letak tetap berfungsi di lebar 375 px.

### 9.7 Yang dihindari

- Gradasi kuat atau berkontras tinggi; gunakan gradasi lembut hanya pada permukaan kartu.
- Label huruf kapital.
- Nomor dekoratif. Nomor hanya dipakai pada langkah 1 sampai 3 karena alurnya berurutan.
- Panah di teks tombol.
- Kartu seragam dengan bayangan abu-abu yang sama.
- Warna yang ditulis langsung di komponen. Gunakan token.

## 10. Pengujian

Vitest dijalankan dengan `npm test`. Setiap cipher wajib punya test enkripsi, dekripsi, dan round-trip.

Test vector yang wajib ada:

| Cipher | Input | Kunci | Hasil yang diharapkan |
|---|---|---|---|
| Vigenère | `ATTACKATDAWN` | `LEMON` | `LXFOPVEFRNHR` |
| Auto-Key | `ATTACKATDAWN` | `QUEENLY` | `QNXEPVYTWTWP` |
| Affine | `AFFINECIPHER` | a=5, b=8 | `IHHWVCSWFRCP` |
| Hill (3×3) | `ACT` | `GYBNQKURP` | `POH` |

Kasus tepi yang wajib ada:
- Affine dengan a=2 ditolak.
- Hill dengan matriks `[[2,4],[6,8]]` ditolak (singular).
- Playfair: huruf kembar disisipi X (contoh `BALLOON`), panjang ganjil ditambah X, J diubah ke I.
- Playfair: tiga kasus pasangan (sebaris, sekolom, persegi panjang).
- Extended Vigenère: round-trip untuk teks Unicode dan seluruh rentang byte 0–255.
- Cipher 26 huruf: angka, spasi, dan tanda baca dibuang.

Test vector di atas harus diverifikasi dengan kalkulator atau sumber buku teks sebelum dicantumkan di laporan.

## 11. Catatan laporan

Hasil pengujian di BAB IV disusun dalam tabel dengan kolom: cipher, input, kunci, hasil enkripsi, hasil dekripsi, dan status. Screenshot untuk setiap cipher dilampirkan di bagian ini.
