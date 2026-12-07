# DESIGN.md: BumiLapis 3D (Observatorium Geosains Interaktif)

## Identity & Purpose
BumiLapis 3D adalah observatorium dan laboratorium kebumian interaktif berbasis web untuk pelajar, mahasiswa, dan pengajar di Indonesia. Karakter visualnya memadukan **instrumen observatorium antariksa** (pada ruang gelap 3D) dengan **atlas geologi editorial yang jernih** (pada halaman kolom stratigrafi, formasi, sedimentasi, dan laboratorium mineral).

Dial: ENERGY 2 / RHYTHM 2 / MOTION 2

## Color System & Contrast Rationale
Palet dibatasi secara ketat pada netral batu tulis (*slate*) sebagai bidang dasar + 1 aksen termal magma (*amber*), ditambah warna data ilmiah (litologi, seri geologi ICS, gelombang P/S) hanya ketika membawa informasi geologi nyata:

- **Dark Theme (`:root` / `.dark`)**: Dipilih sebagai latar alami observatorium ruang angkasa dan pendaran termal interior Bumi.
  - `--bg: #0b0f19`, `--panel: #111827`, `--panel-2: #1a2234`
  - `--ink: #f8fafc` (`16.96:1` di atas `--panel`, lolos AAA)
  - `--muted: #94a3b8` (`6.92:1` di atas `--panel`, lolos AA)
  - `--accent: #f59e0b` dengan `--accent-ink: #0b0f19` (`8.92:1`, lolos AAA)
- **Light Theme (`.light`)**: Kertas atlas editorial terang untuk ruang kelas atau pencahayaan siang hari.
  - `--bg: #f8fafc`, `--panel: #ffffff`, `--panel-2: #f1f5f9`
  - `--ink: #0f172a` (`17.85:1` di atas `--panel`, lolos AAA)
  - `--muted: #475569` (`7.58:1` di atas `#ffffff` dan `6.92:1` di atas `#f1f5f9`, lolos AA)
  - `--accent: #b45309` dengan `--accent-ink: #ffffff` (`5.02:1` untuk teks tombol putih & `4.58:1` sebagai teks aksen di atas `--panel-2`, lolos AA)

## Typography Rationale
- **UI & Editorial Prose (`Inter` / system sans)**: Keterbacaan tinggi untuk paragraf penjelasan ilmiah padat, tabel properti batuan, dan label kontrol kecil pada panel samping 380px. Judul memakai `text-wrap: balance`, paragraf memakai `text-wrap: pretty`.
- **Telemetry & Formulas (`JetBrains Mono` + `tabular-nums`)**: Dipakai khusus untuk angka kedalaman (`km`), koordinat lintang-bujur, waktu tiba gelombang seismik (`dtk`), dan rumus kimia mineral agar digit sejajar vertikal saat penggeser digerakkan.

## Surface, Elevation & Radius Hierarchy
- **Ground Plane Matte (`.card`)**: Hampir seluruh kartu, sidebar, dan panel memakai permukaan solid matte dengan garis batas tegas `1px solid var(--line)`. Bayangan besar tidak dipakai secara seragam; elevasi dicadangkan hanya untuk panel mengambang di atas kanvas 3D dan dialog modal.
- **Glass Dose Cap (`.glass`)**: Efek `backdrop-filter` dibatasi hanya pada dialog modal mengambang dan *bottom sheet* mobile (maksimum 1-2 elemen aktif).
- **Radius Scale**:
  - `6px`: Lencana data fungsional (`.chip`) dan tombol kontrol rapat (`.btn-sm`).
  - `8px`: Tombol utama (`.btn`), kotak masukan (`.input`), dan tab.
  - `10px`: Panel instrumen dan kartu kontainer (`.card`, `.glass`).

## Iconography & Mobile Ergonomics
- Seluruh ikon antarmuka memakai garis vektor SVG 1,75-2px yang menggambarkan instrumen nyata (irisan baji, belahan bola, seismograf, satelit orbital, kaca pembesar), tanpa emoji dekoratif.
- Pada layar sentuh / mobile (`<= 899px`), seluruh tombol interaktif memiliki bidang sentuh minimum `44 x 44 px` dengan jarak aman terhadap *safe-area-inset*.
