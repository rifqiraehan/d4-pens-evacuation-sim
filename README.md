# Simulasi Evakuasi Gedung D4 PENS

Repositori simulasi dan visualisasi evakuasi Gedung D4 PENS yang mencakup **aplikasi web animasi agen** serta ***notebook* Jupyter** alur lengkap model v4 (berbasis agen dengan jaringan antrean FIFO berkapasitas metode hidraulik SFPE dan 30 replikasi Monte Carlo).

## Ringkasan Proyek

- **Objek:** Gedung D4 PENS (3 lantai, 14 kelas aktif, **974 penghuni** pada beban penuh).
- **Tujuan:** Membandingkan tiga strategi penugasan tangga tanpa renovasi fisik:
  1. **Tangga Terdekat (`K2.S1`):** baseline, **550 ± 1,9 s** (Tangga Barat 548 org, Timur 426 org, Selatan 0 org).
  2. **Heuristik *Greedy* (`K2.S2`):** pemindahan satu per satu dalam batas jalan `65 m`, **500 ± 4,8 s** (−50,5 s).
  3. **Penugasan Seimbang (`K2.S3`):** pencarian menyeluruh ($3^{14}$) yang meminimalkan taksiran waktu puncak dalam batas `65 m`, **393 ± 4,6 s** (**−156,9 ± 5,1 s**, sekitar 29% lebih cepat; beban dibagi 335 / 304 / 335 org).
- **Status Verifikasi & Validasi:** Lulus seluruh 6 uji verifikasi otomatis (**V1–V6**), **belum divalidasi dengan data lapangan** (pengukuran waktu jalan 6 Des $n=1$ dipakai sebagai kalibrasi kecepatan & uji sensitivitas, bukan validasi).

## Struktur Repositori

```text
d4-pens-evacuation-sim/
├── animation/                # Aplikasi web animasi interaktif K2.S1 vs K2.S3 (seed 1000)
│   ├── index.html
│   ├── components/           # Komponen UI modular
│   ├── data/seed1000.js      # Rekaman waktu gerbang 974 agen (546,17 s vs 387,40 s)
│   ├── scripts/              # Geometri skematis, renderer kanvas FIFO, & state app
│   └── styles/theme.css      # Tema cerah responsif
├── notebooks/
│   └── simulasi_evakuasi_d4.ipynb  # Notebook alur bersih (verifikasi, 30 replikasi, plot, tabel)
├── data/referensi/           # Berkas teks acuan hasil simulasi & sensitivitas kecepatan
├── outputs/
│   ├── figures/              # Diagram konseptual & grafik hasil (PNG 200 dpi)
│   └── tables/               # Tabel hasil (CSV & Markdown)
└── requirements.txt          # Dependensi Python terkunci
```

## Cara Menjalankan

### 1. Aplikasi Web Animasi
Jalankan server HTTP statis dari folder `animation/`, lalu buka `http://localhost:8000` di peramban:

```bash
cd animation
python -m http.server 8000
```

### 2. Notebook Simulasi
Siapkan lingkungan virtual Python, instal dependensi, lalu jalankan *Restart & Run All*:

```bash
python -m venv .venv
# Windows PowerShell: .venv\Scripts\Activate.ps1
# Linux/macOS: source .venv/bin/activate
pip install -r requirements.txt
jupyter nbconvert --to notebook --execute --inplace notebooks/simulasi_evakuasi_d4.ipynb
```
