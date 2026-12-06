| Parameter | Nilai | Klasifikasi | Keterangan / Sumber |
| --- | --- | --- | --- |
| Jumlah lantai, lebar pintu/tangga/keluar | 3 lantai; 0,9 / 1,35 / 1,52 / 3,42 / 1,75 / 4,50 m | MEASURED | Pengukuran langsung tim (2 & 5 Des 2026) |
| Jumlah dan sebaran 14 kelas aktif | 4 kelas A (Lt. 3) + 10 kelas B (Lt. 2 & 3) | OBSERVED | Observasi lapangan tim |
| 10 jarak koridor & jarak tangga ke keluar | Graf simpul TB, TT, TS, WA, EA, WB, EB, LB | MEASURED | Normalisasi kuadrat terkecil (residu <= 1,5 m) |
| Penghuni per kelas penuh (A / B) | 91 / 61 orang | ASSUMED | Asumsi 90+1 dosen dan 60+1 dosen |
| Total penghuni gedung | 974 orang | DERIVED | 4 x 91 + 10 x 61 |
| Konstanta SFPE (a, k_flat, D_door, lapisan batas) | 0,266 m^2/org; 1,40; 1,9 org/m^2; 0,15 m | REFERENCED | CFPA-E Guideline No. 19, C/VM2 |
| Konstanta k tangga | 1,16 | ASSUMED | Dipilih dalam rentang 1,00-1,23 Blair (2010) dan diuji sensitivitasnya +-20% |
| Asumsi undakan area keluar | ~3 anak tangga (aktif) | ASSUMED | Perkiraan pengguna, tidak diukur |
| Batas jarak jalan strategi S2/S3 | 65 m | ASSUMED | Asumsi tim tanpa dasar empiris (diuji pada 40 dan 90 m) |
| Waktu pra-evakuasi | LogNormal (rata-rata 33 s, SD 10 s) | SYNTHETIC | Dibangkitkan acak; merujuk studi ruang kuliah Swedia (basis Lovreglio dkk.) |
| Kecepatan jalan datar | Normal(1,2; 0,2^2) dipotong [0,6; 1,8] m/s | SYNTHETIC | Dibangkitkan acak berdasarkan asumsi variasi kecepatan individu |
| Bilangan kepatuhan rute | Uniform(0, 1) | SYNTHETIC | Dibangkitkan acak untuk uji kepatuhan (100% dasar; uji 80/60/40%) |
