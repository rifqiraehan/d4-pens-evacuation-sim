function HeaderComponent() {
  return `
    <header>
      <div>
        <h1>Simulasi Evakuasi Gedung D4 PENS</h1>
        <p class="subtitle">Perbandingan Tangga Terdekat vs Penugasan Seimbang · Denah skematis (tidak berskala)</p>
      </div>
      <button id="btnGuide" class="guide-btn" type="button">Panduan</button>
    </header>
  `;
}

function ControlsComponent() {
  return `
    <section class="controls">
      <div class="ctrl-row">
        <button id="btnPlay" class="primary" type="button">Putar</button>
        <button id="btnReset" type="button">Reset</button>
        <span class="clock" id="clockTxt">t = 0.0 s</span>
        <input id="scrubber" class="scrubber" type="range" min="0" max="600" step="any" value="0" aria-label="Waktu simulasi">
        <div class="sep"></div>
        <span class="lbl-muted">Kecepatan:</span>
        <button class="spd" data-spd="1" type="button">1x</button>
        <button class="spd" data-spd="5" type="button">5x</button>
        <button class="spd active" data-spd="10" type="button">10x</button>
        <button class="spd" data-spd="25" type="button">25x</button>
      </div>
      <div class="ctrl-row">
        <span class="lbl-muted">Lompat:</span>
        <button class="jmp" data-t="0" type="button">Awal</button>
        <button class="jmp" data-t="150" type="button">150 s</button>
        <button class="jmp" id="jmpS3" data-t="387.40" type="button">Seimbang Selesai</button>
        <button class="jmp" id="jmpS1" data-t="546.17" type="button">Terdekat Selesai</button>
        <div class="sep"></div>
        <span class="lbl-muted">Lantai:</span>
        <button class="flbtn active" data-fl="all" type="button">Semua</button>
        <button class="flbtn" data-fl="3" type="button">Lt. 3</button>
        <button class="flbtn" data-fl="2" type="button">Lt. 2</button>
        <button class="flbtn" data-fl="1" type="button">Lt. 1</button>
        <div class="sep"></div>
        <button id="btnHighlight" type="button">Sorot Pengalihan</button>
      </div>
      <div class="legend">
        <span class="leg-item"><svg width="12" height="12"><circle cx="6" cy="6" r="5" fill="#2563eb"/></svg> Kelas A Lt. 3</span>
        <span class="leg-item"><svg width="12" height="12"><rect x="1" y="1" width="10" height="10" fill="#ea580c"/></svg> Kelas B Lt. 3</span>
        <span class="leg-item"><svg width="12" height="12"><polygon points="6,1 11,11 1,11" fill="#0d9488"/></svg> Kelas B Lt. 2</span>
        <span class="leg-item"><svg width="12" height="12"><rect x="2" y="2" width="8" height="8" fill="#16a34a"/></svg> Pintu / Keluar</span>
        <span class="leg-item"><svg width="12" height="12"><circle cx="6" cy="6" r="5" fill="none" stroke="#ca8a04" stroke-width="2"/></svg> Dialihkan S3</span>
      </div>
    </section>
  `;
}

function ScenarioCardComponent({ key, title, badge, badgeClass, barColor }) {
  return `
    <article class="card" id="card${key}">
      <div class="card-head">
        <div class="card-title">${title} <span class="badge ${badgeClass}">${badge}</span></div>
        <div class="stat-line">Keluar: <strong id="out${key}">0 / 974</strong> · Selesai: <strong id="tot${key}"></strong></div>
      </div>
      <div class="prog-wrap"><div id="prog${key}" class="prog-bar" style="background:${barColor}"></div></div>
      <div class="canvas-box"><canvas id="cv${key}" class="sim"></canvas></div>
      <div class="stair-bars" id="bars${key}"></div>
    </article>
  `;
}

function ChartPanelComponent() {
  return `
    <section class="chart-card">
      <div class="chart-head">
        <strong>Grafik Kumulatif Progres Penghuni Keluar</strong>
        <span class="stat-line">Tangga Terdekat (K2.S1) vs Penugasan Seimbang (K2.S3) · Hemat waktu: <strong id="diffSeed"></strong></span>
      </div>
      <canvas id="chart" role="slider" aria-label="Grafik kumulatif progres penghuni keluar interaktif"></canvas>
    </section>
  `;
}

function GuideModalComponent() {
  return `
    <div id="guideModal" class="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="guideTitle" hidden>
      <div class="modal-box">
        <div class="modal-head">
          <h2 id="guideTitle">Panduan Membaca Simulasi</h2>
          <button id="btnGuideClose" type="button" aria-label="Tutup panduan">Tutup</button>
        </div>
        <div class="modal-sec">
          <h3>1. Skenario yang Dibandingkan</h3>
          <ul>
            <li><strong>K2.S1 (Tangga Terdekat):</strong> Kondisi normal dengan dua area keluar (Barat dan Selatan). Setiap kelas menuju tangga terdekat sehingga Tangga Selatan kosong (0 orang) sementara Barat dan Timur mengantre panjang.</li>
            <li><strong>K2.S3 (Penugasan Seimbang):</strong> Tujuh kelas dialihkan rutenya (A301, B301-B303, B202 ke Selatan; B304, B204 ke Barat) agar beban tiga tangga merata dan waktu evakuasi jauh lebih cepat.</li>
          </ul>
        </div>
        <div class="modal-sec">
          <h3>2. Simbol pada Denah</h3>
          <ul>
            <li><strong>Lingkaran biru:</strong> Penghuni Kelas A Lantai 3 (pintu di sisi Timur).</li>
            <li><strong>Persegi oranye:</strong> Penghuni Kelas B Lantai 3 (pintu di sisi Barat).</li>
            <li><strong>Segitiga hijau:</strong> Penghuni Kelas B Lantai 2 (pintu di sisi Barat).</li>
            <li><strong>Kotak hijau:</strong> Pintu kelas dan area keluar (Barat / Selatan).</li>
            <li><strong>Lencana merah Q:n (Lt. 3 &amp; Lt. 2):</strong> Jumlah orang yang sedang mengantre masuk gerbang tangga pada lantai tersebut.</li>
            <li><strong>Lencana biru T:n (Lt. 1):</strong> Jumlah orang yang baru tiba di kaki tangga Lantai 1 sebelum menuju area keluar.</li>
          </ul>
        </div>
        <div class="modal-sec">
          <h3>3. Kontrol Cepat</h3>
          <ul>
            <li>Tekan <strong>Spasi</strong> untuk Putar/Jeda, atau <strong>R</strong> untuk Reset ke t = 0 s.</li>
            <li>Geser slider waktu atau klik langsung grafik progres untuk melompat ke detik tertentu.</li>
            <li>Klik <strong>Sorot Pengalihan</strong> untuk menandai 7 kelas yang rutenya diubah pada K2.S3.</li>
          </ul>
        </div>
        <div class="modal-sec">
          <h3>4. Catatan Model</h3>
          <p>Simulasi memuat 974 penghuni (14 kelas penuh, 3 lantai, replikasi seed 1000). Denah bersifat skematis (tidak berskala). Tata letak antrean di koridor dan box tangga hanya ilustrasi visual (model tidak memodelkan kapasitas koridor), dan penempatan kursi di dalam kelas hanya kosmetik. Model v4 sudah terverifikasi (V1-V6), belum divalidasi dengan data lapangan.</p>
        </div>
      </div>
    </div>
  `;
}

function mountUI() {
  document.getElementById("slot-header").innerHTML = HeaderComponent();
  document.getElementById("slot-controls").innerHTML = ControlsComponent();
  document.getElementById("slot-scenarios").innerHTML = [
    ScenarioCardComponent({
      key: "S1",
      title: "Tangga Terdekat",
      badge: "K2.S1",
      badgeClass: "badge-s1",
      barColor: "var(--s1)",
    }),
    ScenarioCardComponent({
      key: "S3",
      title: "Penugasan Seimbang",
      badge: "K2.S3",
      badgeClass: "badge-s3",
      barColor: "var(--s3)",
    }),
  ].join("");
  document.getElementById("slot-chart").innerHTML = ChartPanelComponent();
  document.getElementById("slot-modal").innerHTML = GuideModalComponent();
}
