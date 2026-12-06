// 2 kondisi animasi transisi menuruni tangga antar-lantai (false = dihilangkan agar tidak keluar dari box lantai)
const SHOW_STAIR_TRANSIT = false;

// Kepala antrean lorong tangga (FIFO campuran A & B tepat sebelum box tangga), lalu cabang koridor A dan B
const STAIR_HEAD_PATHS = {
  0: prepRoute([[145, 96], [145, 132]]),     // Kepala antrean T. Barat
  1: prepRoute([[875, 96], [875, 132]]),     // Kepala antrean T. Timur
  2: prepRoute([[145, 502], [145, 450]]),    // Kepala antrean T. Selatan
};

const STAIR_BRANCH_A = {
  0: prepRoute([[155, 138], [820, 138]]),
  1: prepRoute([[865, 138], [200, 138]]),
  2: prepRoute([[145, 440], [145, 138], [820, 138]]),
};

const STAIR_BRANCH_B = {
  0: prepRoute([[145, 148], [145, 255], [820, 255]]),
  1: prepRoute([[875, 148], [875, 255], [200, 255]]),
  2: prepRoute([[155, 506], [875, 506], [875, 255], [200, 255]]),
};

const STAIR_L2_B = {
  0: prepRoute([[145, 100], [145, 255], [820, 255]]),
  1: prepRoute([[875, 100], [875, 255], [200, 255]]),
  2: prepRoute([[145, 500], [145, 255], [820, 255]]),
};

const EXIT_QUEUE_PATHS = {
  0: prepRoute([[94, 138], [145, 138], [875, 138]]),    // Keluar Barat
  1: prepRoute([[94, 492], [145, 492], [145, 138]]),    // Keluar Selatan
};

function sampleQueueOnPath(route, rank, lanes = 3, spacing = 5.5) {
  const laneOffsets = lanes === 3 ? [-6, 0, 6] : [-7.5, -2.5, 2.5, 7.5];
  const lane = rank % lanes;
  const row = Math.floor(rank / lanes);
  const dist = Math.min(row * spacing, Math.max(route.total - 2, 0));
  const u = route.total > 0 ? dist / route.total : 0;
  const [px, py] = sampleRoute(route, u);

  const target = u * route.total;
  let dx = 0, dy = 1;
  for (let i = 1; i < route.segs.length; i++) {
    if (target <= route.segs[i] || i === route.segs.length - 1) {
      dx = route.pts[i][0] - route.pts[i - 1][0];
      dy = route.pts[i][1] - route.pts[i - 1][1];
      break;
    }
  }
  const len = Math.hypot(dx, dy) || 1;
  const nx = -dy / len;
  const ny = dx / len;
  const off = laneOffsets[lane];
  return [px + nx * off, py + ny * off];
}

function placeInStairBox(sx, sy, rank, dense = false) {
  if (dense) {
    const col = rank % 16;
    const row = Math.floor(rank / 16);
    const x = sx - 38 + col * 5;
    const y = sy - 19 + Math.min(row, 10) * 4;
    return [x, y];
  }
  const col = rank % 12;
  const row = Math.floor(rank / 12);
  const x = sx - 33 + col * 6;
  const y = sy - 16 + row * 6;
  return [x, y];
}

function renderScenario(canvasId, scenData, barsId, outId, progId, barColor) {
  const cv = document.getElementById(canvasId);
  const floors = floorMode === "all" ? [3, 2, 1] : [Number(floorMode)];
  const totalH = floors.length * DATA.floor_h;
  const dpr = window.devicePixelRatio || 1;
  const cssW = cv.clientWidth || 680;
  const scale = cssW / DATA.floor_w;
  const cssH = Math.round(totalH * scale);
  if (cv.width !== Math.round(cssW * dpr) || cv.height !== Math.round(cssH * dpr)) {
    cv.width = Math.round(cssW * dpr);
    cv.height = Math.round(cssH * dpr);
  }
  const ctx = cv.getContext("2d");
  ctx.save();
  ctx.scale(dpr * scale, dpr * scale);

  const floorIdx = {};
  floors.forEach((f, idx) => {
    floorIdx[f] = idx * DATA.floor_h;
    drawFloorBase(ctx, f, floorIdx[f], scenData);
  });

  let exited = 0;
  // Format moving: [ci, origFl, curFl, x, y] agar warna & bentuk asal selalu terjaga di semua lantai
  const moving = [];
  const doorQ = {};
  const stairQ3 = [[], [], []];
  const stairQ2All = [[], [], []];    // Hanya pengantre aktif gerbang 2->1 (FIFO murni menurut tS2a)
  const stairTransit3 = [[], [], []]; // Agen sedang menuruni tangga 3->2 (sudah lolos gerbang 3->2)
  const stairTransit2 = [[], [], []]; // Agen sedang menuruni tangga 2->1 (sudah lolos gerbang 2->1)
  const stairBoxL1 = [[], [], []];    // Agen yang tiba di kaki tangga Lt. 1
  const stairPassed = [0, 0, 0];      // Agen yang sudah selesai menuruni tangga hingga kaki Lt. 1
  const exitQ = [[], []];

  for (let i = 0; i < scenData.agents.length; i++) {
    const a = scenData.agents[i];
    const [ci, fl, si, ei, ox, oy, tPre, tDa, tDo, tSa, tS3o, tS2a, tS2o, tS1a, tEa, tEo] = a;
    if (simT >= tS1a) {
      stairPassed[si]++;
    }
    if (simT >= tEo) {
      exited++;
      continue;
    }

    const cObj = DATA.classes[ci];
    const sName = DATA.stairs[si];
    const eName = DATA.exits[ei];

    if (simT < tPre) {
      moving.push([ci, fl, fl, ox, oy]);
    } else if (simT < tDa) {
      moving.push([ci, fl, fl, lerp(ox, cObj.door[0], tPre, tDa, simT), lerp(oy, cObj.door[1], tPre, tDa, simT)]);
    } else if (simT < tDo) {
      (doorQ[ci] = doorQ[ci] || []).push({ ci, fl, arr: tDa, out: tDo });
    } else if (simT < tSa) {
      const r = CORR_ROUTES[`${cObj.id}|${sName}`];
      const u = (simT - tDo) / Math.max(tSa - tDo, 1e-6);
      const [x, y] = sampleRoute(r, u);
      moving.push([ci, fl, fl, x, y]);
    } else if (fl === 3 && simT < tS3o) {
      stairQ3[si].push({ ci, fl, kind: cObj.kind, arr: tSa, out: tS3o });
    } else if (fl === 3 && simT < tS2a) {
      const [sx, sy] = DATA.stair_xy[sName];
      const f = (simT - tS3o) / Math.max(tS2a - tS3o, 1e-6);
      if (SHOW_STAIR_TRANSIT && floorMode === "all") {
        moving.push([ci, fl, 3, sx + 22, sy + f * DATA.floor_h]);
      } else {
        stairTransit3[si].push({ ci, fl, f });
      }
    } else if (simT < tS2o) {
      stairQ2All[si].push({ ci, fl, arr: tS2a, out: tS2o });
    } else if (simT < tS1a) {
      const [sx, sy] = DATA.stair_xy[sName];
      const f = (simT - tS2o) / Math.max(tS1a - tS2o, 1e-6);
      if (SHOW_STAIR_TRANSIT && floorMode === "all") {
        moving.push([ci, fl, 2, sx + 22, sy + f * DATA.floor_h]);
      } else if (f < 0.5) {
        stairTransit2[si].push({ ci, fl, f });
      } else {
        stairBoxL1[si].push({ ci, fl, arr: tS1a, out: tS1a });
      }
    } else if (simT < tEa) {
      const r = L1_ROUTES[`${sName}|${eName}`];
      const u = (simT - tS1a) / Math.max(tEa - tS1a, 1e-6);
      const [x, y] = sampleRoute(r, u);
      moving.push([ci, fl, 1, x, y]);
    } else {
      exitQ[ei].push({ ci, fl, arr: tEa, out: tEo });
    }
  }

  let plotted = 0;
  function plotAgent(ci, origFl, curFl, x, y) {
    if (floorIdx[curFl] === undefined) return;
    plotted++;
    const cObj = DATA.classes[ci];
    const py = floorIdx[curFl] + y;
    const kindFloor = cObj.kind === "A" ? 0 : (origFl === 3 ? 1 : 2);
    const color = kindFloor === 0 ? "#2563eb" : (kindFloor === 1 ? "#ea580c" : "#0d9488");
    const hl = highlightS3 && Boolean(DATA.rerouted_s3[cObj.id]);
    drawShape(ctx, kindFloor, x, py, 3.6, color, hl);
  }

  for (const [ci, origFl, curFl, x, y] of moving) {
    plotAgent(ci, origFl, curFl, x, y);
  }

  // Antrean pintu kelas (urut waktu keluar pintu agar kepala antrean selalu keluar lebih dulu)
  for (const [ciStr, list] of Object.entries(doorQ)) {
    list.sort((a, b) => (a.out - b.out) || (a.arr - b.arr));
    const cObj = DATA.classes[Number(ciStr)];
    const dir = cObj.kind === "A" ? -1 : 1;
    list.forEach((item, rank) => {
      const col = rank % 4;
      const row = Math.floor(rank / 4);
      const x = cObj.door[0] + (col - 1.5) * 5;
      const y = cObj.door[1] + dir * (6 + row * 5);
      plotAgent(item.ci, item.fl, item.fl, x, y);
    });
  }

  // Antrean tangga Lt. 3 (FIFO: terdepan di dalam box tangga, lalu kepala koridor campuran A/B, lalu cabang koridor A dan B)
  const BOX_CAP = 36;
  const HEAD_CAP = 21;
  for (let si = 0; si < 3; si++) {
    const list = stairQ3[si];
    if (!list.length) continue;
    list.sort((a, b) => (a.arr - b.arr) || (a.out - b.out));
    const [sx, sy] = DATA.stair_xy[DATA.stairs[si]];
    let rankA = 0, rankB = 0;
    list.forEach((item, rank) => {
      let x, y;
      if (rank < BOX_CAP) {
        [x, y] = placeInStairBox(sx, sy, rank, false);
      } else if (rank < BOX_CAP + HEAD_CAP) {
        [x, y] = sampleQueueOnPath(STAIR_HEAD_PATHS[si], rank - BOX_CAP, 3, 5.5);
      } else if (item.kind === "A") {
        [x, y] = sampleQueueOnPath(STAIR_BRANCH_A[si], rankA++, 3, 5.5);
      } else {
        [x, y] = sampleQueueOnPath(STAIR_BRANCH_B[si], rankB++, 3, 5.5);
      }
      plotAgent(item.ci, item.fl, 3, x, y);
    });
  }

  // Antrean tangga Lt. 2 (FIFO gabungan Lt. 2 + Lt. 3 di dalam box tangga; meluber ke koridor Lt. 2 hanya untuk agen Lt. 2)
  for (let si = 0; si < 3; si++) {
    const list = stairQ2All[si];
    if (!list.length) continue;
    list.sort((a, b) => (a.arr - b.arr) || (a.out - b.out));
    const [sx, sy] = DATA.stair_xy[DATA.stairs[si]];
    const denseBox = list.filter((x, idx) => idx < BOX_CAP || x.fl === 3).length > 72;
    let boxRank = 0;
    let corrRank = 0;
    list.forEach((item, rank) => {
      if (rank < BOX_CAP || item.fl === 3) {
        const [x, y] = placeInStairBox(sx, sy, boxRank++, denseBox);
        plotAgent(item.ci, item.fl, 2, x, y);
      } else {
        const [x, y] = sampleQueueOnPath(STAIR_L2_B[si], corrRank++, 3, 5.5);
        plotAgent(item.ci, item.fl, 2, x, y);
      }
    });
  }

  // Agen transit menuruni tangga (digambar terpisah di tepi dalam box tangga tanpa menggeser/mengubah antrean FIFO atau badge Q:n)
  for (let si = 0; si < 3; si++) {
    const [sx, sy] = DATA.stair_xy[DATA.stairs[si]];
    stairTransit3[si].forEach((item, idx) => {
      const flDraw = item.f < 0.5 ? 3 : 2;
      plotAgent(item.ci, item.fl, flDraw, sx + 36, sy - 14 + (idx % 6) * 5);
    });
    stairTransit2[si].forEach((item, idx) => {
      plotAgent(item.ci, item.fl, 2, sx + 36, sy - 14 + (idx % 6) * 5);
    });
  }

  // Box kaki tangga Lt. 1 (FIFO agen yang tiba di Lt. 1)
  for (let si = 0; si < 3; si++) {
    const list = stairBoxL1[si];
    if (!list.length) continue;
    list.sort((a, b) => (a.arr - b.arr) || (a.out - b.out));
    const [sx, sy] = DATA.stair_xy[DATA.stairs[si]];
    list.forEach((item, rank) => {
      const [x, y] = placeInStairBox(sx, sy, rank, list.length > 72);
      plotAgent(item.ci, item.fl, 1, x, y);
    });
  }

  // Antrean area keluar Lt. 1 (FIFO: terdepan di dalam box keluar, sisanya sepanjang koridor Lantai 1)
  const EXIT_BOX_CAP = 20;
  for (let ei = 0; ei < 2; ei++) {
    const list = exitQ[ei];
    if (!list.length) continue;
    list.sort((a, b) => (a.arr - b.arr) || (a.out - b.out));
    const [ex, ey] = DATA.exit_xy[DATA.exits[ei]];
    const route = EXIT_QUEUE_PATHS[ei];
    list.forEach((item, rank) => {
      let x, y;
      if (rank < EXIT_BOX_CAP) {
        const col = rank % 5;
        const row = Math.floor(rank / 5);
        x = ex - 56 + col * 11;
        y = ey - 16 + row * 10;
      } else {
        [x, y] = sampleQueueOnPath(route, rank - EXIT_BOX_CAP, 3, 6.0);
      }
      plotAgent(item.ci, item.fl, 1, x, y);
    });
  }

  // Badge jumlah antrean aktif di tangga
  for (const f of floors) {
    if (f === 1) {
      for (let si = 0; si < 3; si++) {
        const q = stairBoxL1[si].length;
        if (q > 0) {
          const [sx, sy] = DATA.stair_xy[DATA.stairs[si]];
          const py = floorIdx[f] + sy - 28;
          ctx.fillStyle = "#0284c7";
          ctx.beginPath();
          ctx.roundRect(sx + 18, py - 10, 42, 18, 9);
          ctx.fill();
          ctx.fillStyle = "#ffffff";
          ctx.font = "bold 11px system-ui, sans-serif";
          ctx.textAlign = "center";
          ctx.fillText(`T:${q}`, sx + 39, py + 3);
        }
      }
      continue;
    }
    for (let si = 0; si < 3; si++) {
      const q = f === 3 ? stairQ3[si].length : stairQ2All[si].length;
      if (q > 0) {
        const [sx, sy] = DATA.stair_xy[DATA.stairs[si]];
        const py = floorIdx[f] + sy - 28;
        ctx.fillStyle = "#dc2626";
        ctx.beginPath();
        ctx.roundRect(sx + 18, py - 10, 42, 18, 9);
        ctx.fill();
        ctx.fillStyle = "#ffffff";
        ctx.font = "bold 11px system-ui, sans-serif";
        ctx.textAlign = "center";
        ctx.fillText(`Q:${q}`, sx + 39, py + 3);
      }
    }
  }
  ctx.restore();

  window.__SIM_COUNTS__ = window.__SIM_COUNTS__ || {};
  window.__SIM_COUNTS__[canvasId] = { plotted, exited, total: plotted + exited };

  document.getElementById(outId).textContent = `${exited} / ${DATA.n_agents}`;
  document.getElementById(progId).style.width = `${(exited / DATA.n_agents) * 100}%`;

  const barsEl = document.getElementById(barsId);
  barsEl.innerHTML = DATA.stairs.map((sName, si) => {
    const tot = scenData.stair_count[sName];
    const waitAvg = scenData.stair_wait[sName];
    const qNow = stairQ3[si].length + stairQ2All[si].length;
    const progPct = tot > 0 ? (stairPassed[si] / tot) * 100 : 0;
    const idle = tot === 0;
    return `<div class="sbar">
      <div class="sbar-top">
        <span>Tangga ${sName}</span>
        <span class="${idle ? "idle-tag" : ""}">${idle ? "0 org (Kosong)" : `${stairPassed[si]} / ${tot} org`}</span>
      </div>
      <div class="sbar-track" title="Progres agen yang sudah selesai menuruni tangga"><div class="sbar-fill" style="width:${progPct}%;background:${idle ? "#dc2626" : barColor}"></div></div>
      <div class="sbar-sub">Antre kini: <strong>${qNow}</strong> · Tunggu rata2: ${waitAvg.toFixed(0)} s</div>
    </div>`;
  }).join("");
}

function renderChart() {
  const cv = document.getElementById("chart");
  const dpr = window.devicePixelRatio || 1;
  const W = cv.clientWidth || 1200;
  const H = 205;
  if (cv.width !== Math.round(W * dpr) || cv.height !== Math.round(H * dpr)) {
    cv.width = Math.round(W * dpr);
    cv.height = Math.round(H * dpr);
  }
  cv.style.height = `${H}px`;
  const ctx = cv.getContext("2d");
  ctx.save();
  ctx.scale(dpr, dpr);
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, W, H);

  const padL = 58, padR = 18, padT = 22, padB = 42;
  const cw = W - padL - padR, ch = H - padT - padB;
  const tx = (t) => padL + (t / MAX_T) * cw;
  const ty = (n) => padT + ch - (n / DATA.n_agents) * ch;

  ctx.strokeStyle = "#e2e8f0";
  ctx.lineWidth = 1;
  ctx.fillStyle = "#64748b";
  ctx.font = "11px system-ui, sans-serif";
  ctx.textAlign = "right";
  for (const yv of [0, 250, 500, 750, 974]) {
    const y = ty(yv);
    ctx.beginPath(); ctx.moveTo(padL, y); ctx.lineTo(W - padR, y); ctx.stroke();
    ctx.fillText(String(yv), padL - 6, y + 4);
  }
  ctx.textAlign = "center";
  for (let tv = 0; tv <= MAX_T; tv += 100) {
    const x = tx(tv);
    ctx.beginPath(); ctx.moveTo(x, padT); ctx.lineTo(x, H - padB); ctx.stroke();
    ctx.fillText(`${tv}s`, x, H - padB + 14);
  }

  // Label sumbu X dan Y
  ctx.fillStyle = "#334155";
  ctx.font = "bold 11px system-ui, sans-serif";
  ctx.textAlign = "center";
  ctx.fillText("Waktu Simulasi (detik)", padL + cw / 2, H - 6);

  ctx.save();
  ctx.translate(14, padT + ch / 2);
  ctx.rotate(-Math.PI / 2);
  ctx.fillText("Jumlah Orang Keluar", 0, 0);
  ctx.restore();

  for (const [scen, col] of [[S1, "#d97706"], [S3, "#059669"]]) {
    ctx.strokeStyle = col;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    scen.cum.forEach(([t, n], idx) => {
      const x = tx(t), y = ty(n);
      if (idx === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    });
    if (scen.total < MAX_T) {
      ctx.lineTo(tx(MAX_T), ty(DATA.n_agents));
    }
    ctx.stroke();
  }

  // Penanda waktu selesai S3 dan S1
  ctx.setLineDash([4, 4]);
  for (const [scen, col, lbl] of [
    [S3, "#059669", `S3: ${S3.total.toFixed(1)} s`],
    [S1, "#d97706", `S1: ${S1.total.toFixed(1)} s`],
  ]) {
    const sx = tx(scen.total);
    ctx.strokeStyle = col;
    ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.moveTo(sx, padT); ctx.lineTo(sx, H - padB); ctx.stroke();
    ctx.fillStyle = col;
    ctx.font = "bold 11px system-ui, sans-serif";
    ctx.textAlign = scen === S1 ? "right" : "center";
    ctx.fillText(lbl, scen === S1 ? sx - 4 : sx, padT - 6);
  }
  ctx.setLineDash([]);

  // Legenda mini di area grafik
  ctx.textAlign = "left";
  ctx.font = "bold 11px system-ui, sans-serif";
  for (const [idx, col, txt] of [[0, "#059669", "K2.S3 Seimbang"], [1, "#d97706", "K2.S1 Terdekat"]]) {
    const ly = padT + 10 + idx * 16;
    ctx.strokeStyle = col;
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(padL + 8, ly); ctx.lineTo(padL + 22, ly); ctx.stroke();
    ctx.fillStyle = col;
    ctx.fillText(txt, padL + 27, ly + 4);
  }

  // Playhead
  const px = tx(simT);
  ctx.strokeStyle = "#0284c7";
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(px, padT); ctx.lineTo(px, H - padB); ctx.stroke();
  ctx.restore();
}
