# Desain Tengahan: Warung Senja

Arah yang dipilih owner: **A · Warung Senja**. Hangat dan ramah, seperti warung tempat biasa kalian nongkrong: krem, merah cabai, sudut membulat. Mobile-first (390px), juga nyaman di laptop (1280px). Semua teks Bahasa Indonesia.

Acuan visual: `design/mockup.html` (buka `?semua` untuk semua layar sekaligus). Arah lain yang tidak dipilih tetap tersimpan di `design/directions.html` sebagai catatan.

## Token (salin ke CSS)

```css
:root{
  /* warna */
  --bg:#FFF6E9; --surface:#FFFFFF; --surface-2:#FFF0DC; --line:#F0E2CE; --line-strong:#8F7560;
  --text:#2B1D14; --muted:#6B5546;
  --accent:#C8442B; --accent-hover:#AF3A23; --accent-press:#8E2C18; --on-accent:#FFFFFF;
  --link:#1F6F6B; --focus:#1F6F6B; --ink:#2B1D14; --on-ink:#FFF6E9; --active-bg:#FFF1EC;
  --ok-bg:#DFF1E3; --ok-text:#17562F;        /* sukses */
  --warn-bg:#FFE9C7; --warn-text:#6A3B00;    /* peringatan / petunjuk */
  --danger-bg:#FDE3DC; --danger-text:#8F2110;/* bahaya / error */
  --kafe-bg:#F3DFC6; --kafe-text:#5E3410; --resto-bg:#D6EBD9; --resto-text:#1B5A34;
  --pin:#1F6F6B;   /* pin Peserta */
  --mid:#C8442B;   /* Titik Tengah */
  --disabled-bg:#EADFD0; --disabled-text:#7A6857;
  /* font */
  --font-head:'Fraunces',Georgia,'Times New Roman',serif;
  --font-body:'Nunito',system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;
  /* spacing */
  --s1:4px; --s2:8px; --s3:12px; --s4:16px; --s5:24px; --s6:32px; --s7:48px;
  /* radius */
  --r-s:14px; --r:20px; --r-l:28px; --r-pill:999px;
  /* bayangan */
  --shadow:0 4px 14px rgba(122,74,31,.12);
  --shadow-pop:0 10px 28px rgba(122,74,31,.2);
  --shadow-btn:0 4px 0 var(--accent-press);
}
```

### Palet dan kontras

Teks ≥ 4.5:1. Elemen non-teks (garis input, pin, cincin fokus) ≥ 3:1. Dihitung dengan rumus WCAG 2.x.

| Peran | Pasangan teks / latar | Rasio |
|---|---|---|
| Teks | `--text` #2B1D14 di `--bg` #FFF6E9 | 15.22 |
| Teks | `--text` di `--surface` #FFFFFF | 16.30 |
| Teks | `--text` di `--active-bg` #FFF1EC | 14.78 |
| Teks redup | `--muted` #6B5546 di `--bg` | 6.51 |
| Teks redup | `--muted` di `--surface` | 6.97 |
| Teks redup | `--muted` di `--surface-2` #FFF0DC | 6.22 |
| Teks redup | `--muted` di `--active-bg` | 6.32 |
| Tautan | `--link` #1F6F6B di `--bg` | 5.53 |
| Tautan | `--link` di `--surface` | 5.92 |
| Tombol utama | `--on-accent` #FFFFFF di `--accent` #C8442B | 4.86 |
| Tombol utama (hover) | `--on-accent` di `--accent-hover` #AF3A23 | 6.08 |
| Judul "Tengahan" | `--accent` di `--bg` | 4.54 |
| Sukses | `--ok-text` #17562F di `--ok-bg` #DFF1E3 | 7.40 |
| Peringatan / petunjuk | `--warn-text` #6A3B00 di `--warn-bg` #FFE9C7 | 7.92 |
| Bahaya / error | `--danger-text` #8F2110 di `--danger-bg` #FDE3DC | 7.19 |
| Label Kafe | `--kafe-text` #5E3410 di `--kafe-bg` #F3DFC6 | 8.19 |
| Label Restoran | `--resto-text` #1B5A34 di `--resto-bg` #D6EBD9 | 6.54 |
| Chip aktif | `--on-ink` #FFF6E9 di `--ink` #2B1D14 | 15.22 |
| Garis input/tombol (non-teks) | `--line-strong` #8F7560 di `--bg` / `--surface` | 4.02 / 4.30 |
| Cincin fokus (non-teks) | `--focus` #1F6F6B di `--bg` | 5.53 |
| Pin Peserta (non-teks) | `--pin` di warna tile peta #F2EFE9 | 5.16 |
| Titik Tengah (non-teks) | `--mid` di tile peta #F2EFE9 | 4.24 |
| Nonaktif (dikecualikan WCAG) | `--disabled-text` di `--disabled-bg` | 4.05 |

Aturan: error dan sukses tidak pernah hanya warna, selalu ada ikon dan teks. Latar `--accent` dengan teks `--on-accent` hanya untuk teks tebal (tombol, 700+).

**Peta:** aplikasi memakai tile OpenStreetMap yang terang (standar), jadi desain ini dibuat untuk peta terang. Pin dan Titik Tengah selalu punya garis tepi putih agar terbaca di atas jalan, taman, dan sungai. Mockup memakai gambar SVG sebagai pengganti tile.

## Tipografi

Satu font judul (Fraunces 700) dan satu font isi (Nunito 400/600/700/800), dimuat dari Google Fonts dengan `display=swap`. Fallback sistem sudah ada di `--font-head` dan `--font-body`, jadi halaman tetap terbaca kalau font gagal dimuat.

| Pemakaian | Font | Ukuran | Tebal | Tinggi baris |
|---|---|---|---|---|
| Nama "Tengahan" (h1) | Fraunces | 2rem (32px) | 700 | 1.15 |
| Judul bagian (h2: Peserta, Tempat Nongkrong) | Fraunces | 1.15rem | 700 | 1.3 |
| Nama tempat (h3 kartu) | Fraunces | 1.1rem | 700 | 1.3 |
| Isi, input, tombol | Nunito | 1rem (16px) | 400 / 700 | 1.5 |
| Tombol utama | Nunito | 1.05rem | 800 | 1.5 |
| Catatan, waktu tempuh, status | Nunito | 0.875rem | 400–800 | 1.5 |
| Label Kafe/Restoran | Nunito | 0.75rem | 800 | 1.5 |

Ukuran input minimal 16px agar iOS tidak memperbesar halaman saat fokus.

## Spacing, radius, bayangan

- Spacing hanya 4 / 8 / 12 / 16 / 24 / 32 / 48. Jarak antar bagian panel 24, antar kartu 12, isi kartu 8–16, padding panel 16 (HP) dan 32 × 24 (laptop).
- Radius: 14 (tombol, input, saran), 20 (kartu, baris Peserta), 28 (peta, dialog), pill (chip, label).
- Bayangan: `--shadow` untuk kartu, `--shadow-pop` untuk saran alamat, dialog, toast; `--shadow-btn` (tebal 4px, seperti tombol yang ditekan) hanya untuk tombol utama.

## Ikon

Satu set: **Lucide** (lisensi ISC), disalin sebagai `<symbol>` SVG inline (lihat awal `design/mockup.html`), 24×24, garis 2px, `currentColor`, tampil 20px (16px di dalam teks bantu). Tanpa library JS.

| Ikon | Dipakai untuk |
|---|---|
| `x` | Hapus Peserta, tutup dialog |
| `plus` | Tambah orang |
| `check` | Lokasi Rumah sudah dipasang, link disalin |
| `locate` | Pakai lokasi saya |
| `pin` | Belum ada Lokasi Rumah, petunjuk |
| `external-link` | Buka di Google Maps |
| `share-2` | Bagikan |
| `triangle-alert` | Error dan peringatan |
| `refresh-cw` | Coba lagi |
| `coffee` / `utensils` | Label Kafe / Restoran |
| `eye` | "Tampilan saja", catatan Lokasi Rumah tidak dibagikan |

Tombol berisi ikon saja (✕) wajib `aria-label`; ikon di dalam teks diberi `aria-hidden="true"`.

## Komponen

State umum: **fokus** `outline: 3px solid var(--focus); outline-offset: 2px` (tombol utama offset 4px) pada semua kontrol; **target sentuh** min 44×44; **gerak** dimatikan bila `prefers-reduced-motion`.

### Tombol utama ("Bagikan", "Buat tengahan sendiri")
Lebar penuh, tinggi 52, `--accent` + `--on-accent`, radius 14, `--shadow-btn`, teks 800. Satu per layar.
- hover: `--accent-hover`
- ditekan: turun 3px, bayangan jadi 1px
- fokus: cincin teal, offset 4px
- nonaktif (belum ada hasil): `--disabled-bg` / `--disabled-text`, tanpa bayangan, `cursor:not-allowed`
- loading: spinner 18px di kiri label, tombol nonaktif

### Tombol kedua ("Pilih", "Coba lagi", "Salin", "Pakai lokasi saya")
Tinggi min 44, latar `--surface`, garis 2px `--line-strong`, radius 14, teks 700 (kecil: teks `--link`).
- hover: latar `--surface-2`
- terpilih (`aria-pressed="true"`, tombol "Pilih"): latar `--accent`, teks putih
- nonaktif: `--disabled-bg`. Tombol "+ Tambah orang" berubah jadi "Maksimal 5 orang" saat 5 orang; ✕ nonaktif saat tinggal 2 orang.

### Input
Tinggi 44, garis 2px `--line-strong`, latar #FFFCF7, radius 14, placeholder `--muted`. Hover: latar putih. Fokus: cincin teal. Error: garis `--danger-text`, `aria-invalid="true"`, pesan di bawahnya dengan ikon dan `role="alert"`.

### Saran alamat
Daftar tepat di bawah input alamat (bukan melayang menutup baris lain), `role="listbox"`, kartu putih bergaris `--line`, `--shadow-pop`. Tiap baris: nama jalan tebal + wilayah `--muted` kecil, tinggi min 44. Baris aktif/hover `--surface-2`. Panah atas/bawah + Enter memilih, Esc menutup.

### Baris Peserta
Kartu putih radius 20. Kiri: lingkaran bernomor (`--pin`) yang sama dengan nomor di pin peta, di bawahnya tombol "Pilih". Tengah: input nama (opsional, placeholder "Orang N (opsional)"), input alamat ("Ketik alamat…"), status ("Belum ada Lokasi Rumah" / "✓ Lokasi Rumah sudah dipasang"), tombol "Pakai lokasi saya". Kanan: ✕ hapus. Baris yang sedang dipilih: garis `--accent`.

### Chip filter (Semua / Kafe / Restoran)
Pill tinggi 44, sama lebar. Aktif: `--ink` + `--on-ink` (`aria-pressed`). Hover: `--surface-2`.

### Kartu Tempat Nongkrong
Kartu putih radius 20, nama (Fraunces) + label Kafe/Restoran dengan ikon, "0,9 km dari Titik Tengah", baris waktu tempuh per Peserta ("Budi ± 14 menit") sebagai label kecil `--surface-2`, lalu tautan "Buka di Google Maps" (teal, bergaris bawah, ikon, tinggi 44). Terpilih: garis `--accent` + latar `--active-bg` (dan titik di peta diberi lingkaran merah). Hover: garis `--line-strong`. Satu kali catatan "Perkiraan waktu tempuh: perkiraan kasar, belum termasuk macet" di atas daftar. Di Link Bagikan baris waktu tempuh dihilangkan.

### Petunjuk dan peringatan (alert)
Kotak radius 14 dengan ikon + teks. Petunjuk/peringatan: `--warn-*` (ikon `pin`); error: `--danger-*` (ikon `triangle-alert`, `role="alert"`); sukses: `--ok-*`. Error server menyertakan tombol "Coba lagi" di dalam kotaknya.

### Pin dan Titik Tengah di peta
- **Pin Peserta:** pin teal `--pin`, garis putih 2.5px, nomor putih 1–5, label nama di atasnya (putih, teks tebal).
- **Titik Tengah:** lingkaran `--mid` berbingkai putih 5px, halo merah transparan, label "Titik Tengah" bertulisan `--accent-press`. Bentuk bulat berbeda dari pin, supaya tidak tertukar.
- **Tempat Nongkrong:** titik kecil berbingkai putih: coklat #8A4F1D untuk Kafe, hijau #2F7D4F untuk Restoran; yang terpilih diberi halo merah.
- Tombol zoom Leaflet 44×44, atribusi OpenStreetMap tetap terlihat.

### Dialog Bagikan (cadangan salin manual) dan toast
Dialog: kartu putih radius 28, **✕ di kanan atas**, judul "Salin Link Bagikan", kolom link + tombol "Salin". Esc atau ✕ menutup. HP: muncul dari bawah; laptop: di tengah. Toast "Link Bagikan sudah disalin." (`--ink`, `role="status"`) bila salin berhasil.

## State tiap layar

| Layar | Kosong | Loading | Error |
|---|---|---|---|
| Utama / Peserta | 2 baris kosong, petunjuk "Ketik alamat tiap Peserta, atau tekan “Pilih” lalu ketuk peta…", Bagikan nonaktif | — | Alamat: "Alamat tidak ditemukan. Coba tulis nama jalan atau daerahnya saja, atau tekan “Pilih” lalu ketuk peta." Lokasi: "Izin lokasi ditolak. Ketik alamat kamu di atas, atau izinkan lokasi di pengaturan browser." (di bawah baris Peserta yang bersangkutan) |
| Tempat Nongkrong | Kotak putus-putus "Belum ada tempat nongkrong…" | "Mencari…" + spinner + 2 kerangka kartu, Bagikan loading | "Server sedang sibuk…" + tombol "Coba lagi"; "Belum ketemu tempat nongkrong" bila tidak ada hasil sampai 10 km; catatan "Tidak ada tempat dalam 2 km, menampilkan dalam 5 km." saat radius melebar |
| Link Bagikan | — | sama dengan "Mencari…" | "Link ini tidak bisa dibuka. Mungkin terpotong waktu disalin…" + "Buat tengahan sendiri" |

## Layout 390px → 1280px

- **HP (< 768px):** satu kolom. Peta di atas (tinggi sekitar 300px, sudut bawah membulat 28), lalu panel: nama + slogan, petunjuk, Peserta, Tempat Nongkrong, Bagikan di bawah. Padding 16.
- **Laptop (≥ 768px):** layar penuh tinggi (`100dvh`), peta di kiri mengisi sisa lebar, panel kanan lebar 440px (padding 32 × 24) bisa digulir sendiri. Tampilan Link Bagikan memakai panel 480px.
- Tidak ada geser horizontal sampai 320px; lebar kartu mengikuti panel, nama panjang membungkus (`overflow-wrap:anywhere`).
- Pada 5 Peserta di HP, baris tetap satu kolom; peta tetap di atas dan tidak ikut tergulir ke bawah (ikuti perilaku aplikasi saat ini).

## Catatan untuk pembangun

- Tombol utama tetap berlabel **"Bagikan"** (aplikasi memakai menu Web Share, bukan hanya WhatsApp).
- Warna lama (#2a81cb biru, #e4572e) diganti token di atas; pin Leaflet bawaan diganti pin SVG bernomor.
- Mockup dibuat statis. Jarak dan ukuran di mockup adalah acuan, bukan kode siap pakai; tiket berikutnya membangun ulang layar aplikasi.
