function prepRoute(pts) {
  const segs = [0];
  let total = 0;
  for (let i = 1; i < pts.length; i++) {
    const dx = pts[i][0] - pts[i - 1][0];
    const dy = pts[i][1] - pts[i - 1][1];
    total += Math.hypot(dx, dy);
    segs.push(total);
  }
  return { pts, segs, total };
}

function sampleRoute(r, u) {
  if (u <= 0) return r.pts[0];
  if (u >= 1 || r.total <= 0) return r.pts[r.pts.length - 1];
  const target = u * r.total;
  for (let i = 1; i < r.segs.length; i++) {
    if (target <= r.segs[i]) {
      const len = r.segs[i] - r.segs[i - 1];
      const f = len > 0 ? (target - r.segs[i - 1]) / len : 0;
      return [
        r.pts[i - 1][0] + f * (r.pts[i][0] - r.pts[i - 1][0]),
        r.pts[i - 1][1] + f * (r.pts[i][1] - r.pts[i - 1][1]),
      ];
    }
  }
  return r.pts[r.pts.length - 1];
}

function lerp(a, b, t0, t1, t) {
  if (t1 <= t0) return b;
  const f = Math.max(0, Math.min(1, (t - t0) / (t1 - t0)));
  return a + f * (b - a);
}

function drawShape(ctx, kindFloor, x, y, r, color, hl) {
  ctx.fillStyle = color;
  ctx.beginPath();
  if (kindFloor === 0) {
    ctx.arc(x, y, r, 0, Math.PI * 2);
  } else if (kindFloor === 1) {
    ctx.rect(x - r, y - r, r * 2, r * 2);
  } else {
    ctx.moveTo(x, y - r * 1.15);
    ctx.lineTo(x + r * 1.1, y + r * 0.95);
    ctx.lineTo(x - r * 1.1, y + r * 0.95);
    ctx.closePath();
  }
  ctx.fill();
  if (hl) {
    ctx.strokeStyle = "#ca8a04";
    ctx.lineWidth = 1.8;
    ctx.stroke();
  }
}

// 2 kondisi keberadaan objek Lobi (false = dihilangkan pada kondisi normal K2; ubah true bila K3 dibutuhkan)
const SHOW_LOBBY_LOCKED = false;

function drawFloorBase(ctx, floorNum, yOff, scenData) {
  const W = DATA.floor_w, H = DATA.floor_h;
  ctx.save();
  ctx.translate(0, yOff);

  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, W, H);
  ctx.strokeStyle = "#cbd5e1";
  ctx.lineWidth = 2;
  ctx.strokeRect(4, 4, W - 8, H - 8);

  ctx.fillStyle = "#0f172a";
  ctx.font = "bold 17px system-ui, sans-serif";
  ctx.textAlign = "left";
  ctx.fillText(`LANTAI ${floorNum}`, 18, 28);
  ctx.fillStyle = "#64748b";
  ctx.font = "12px system-ui, sans-serif";
  ctx.textAlign = "right";
  ctx.fillText("Utara ↑", W - 18, 26);

  // Koridor skematis
  ctx.strokeStyle = "#e2e8f0";
  ctx.lineWidth = 24;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  ctx.beginPath();
  if (floorNum >= 2) {
    ctx.moveTo(145, 70); ctx.lineTo(145, 530);
    ctx.moveTo(875, 70); ctx.lineTo(875, 530);
    ctx.moveTo(145, 138); ctx.lineTo(875, 138);
    ctx.moveTo(145, 255); ctx.lineTo(875, 255);
    ctx.moveTo(145, 506); ctx.lineTo(875, 506);
  } else {
    ctx.moveTo(145, 70); ctx.lineTo(145, 138); ctx.lineTo(82, 138);
    ctx.moveTo(875, 70); ctx.lineTo(875, 138); ctx.lineTo(145, 138);
    ctx.moveTo(145, 530); ctx.lineTo(145, 492); ctx.lineTo(82, 492);
  }
  ctx.stroke();

  // Dasar Lantai 1
  ctx.fillStyle = "#f1f5f9";
  ctx.strokeStyle = "#cbd5e1";
  ctx.lineWidth = 1.5;
  ctx.fillRect(220, 164, 580, 68);
  ctx.strokeRect(220, 164, 580, 68);
  ctx.fillStyle = "#64748b";
  ctx.font = "bold 12px system-ui, sans-serif";
  ctx.textAlign = "center";
  ctx.fillText("DASAR LANTAI 1", 510, 203);

  // Objek Lapangan Basket (tinggi 120 px seragam di semua lantai)
  ctx.fillStyle = "#f1f5f9";
  ctx.strokeStyle = "#cbd5e1";
  ctx.fillRect(220, 364, 580, 120);
  ctx.strokeRect(220, 364, 580, 120);
  ctx.fillStyle = "#64748b";
  ctx.fillText(floorNum >= 2 ? "LAPANGAN BASKET" : "LAPANGAN BASKET (LANTAI 1)", 510, 428);

  if (floorNum === 1) {
    if (SHOW_LOBBY_LOCKED) {
      ctx.fillStyle = "#e2e8f0";
      ctx.fillRect(440, 118, 140, 24);
      ctx.strokeStyle = "#94a3b8";
      ctx.strokeRect(440, 118, 140, 24);
      ctx.fillStyle = "#475569";
      ctx.font = "bold 11px system-ui, sans-serif";
      ctx.fillText("LOBI (Terkunci)", 510, 134);
    }

    // Area keluar
    for (const [exName, [, ey]] of Object.entries(DATA.exit_xy)) {
      ctx.fillStyle = "#dcfce7";
      ctx.strokeStyle = "#16a34a";
      ctx.lineWidth = 2;
      ctx.fillRect(14, ey - 28, 70, 56);
      ctx.strokeRect(14, ey - 28, 70, 56);
      ctx.fillStyle = "#166534";
      ctx.font = "bold 12px system-ui, sans-serif";
      ctx.fillText("KELUAR", 49, ey - 4);
      ctx.fillText(exName.toUpperCase(), 49, ey + 14);
    }
  }

  // Ruang kelas
  if (floorNum === 2) {
    ctx.strokeStyle = "#cbd5e1";
    ctx.setLineDash([5, 5]);
    ctx.strokeRect(220, 46, 580, 64);
    ctx.setLineDash([]);
    ctx.fillStyle = "#94a3b8";
    ctx.font = "12px system-ui, sans-serif";
    ctx.fillText("(Lantai 2 tanpa Kelas A)", 510, 82);
  }

  for (const c of DATA.classes) {
    if (c.floor !== floorNum) continue;
    const isRerouted = Boolean(DATA.rerouted_s3[c.id]);
    const hl = highlightS3 && isRerouted;
    ctx.fillStyle = hl ? "#fef9c3" : "#f8fafc";
    ctx.strokeStyle = hl ? "#ca8a04" : "#94a3b8";
    ctx.lineWidth = hl ? 2.5 : 1.5;
    ctx.fillRect(c.x1, c.y1, c.x2 - c.x1, c.y2 - c.y1);
    ctx.strokeRect(c.x1, c.y1, c.x2 - c.x1, c.y2 - c.y1);

    ctx.fillStyle = "#16a34a";
    ctx.fillRect(c.door[0] - 6, c.door[1] - 4, 12, 8);

    ctx.fillStyle = hl ? "#854d0e" : "#0f172a";
    ctx.font = "bold 12px system-ui, sans-serif";
    ctx.textAlign = "left";
    ctx.fillText(c.id, c.x1 + 7, c.y1 + 17);
    ctx.textAlign = "right";
    ctx.font = "11px system-ui, sans-serif";
    ctx.fillStyle = hl ? "#a16207" : "#475569";
    ctx.fillText("->" + scenData.asg[c.id][0], c.x2 - 6, c.y1 + 16);
  }

  // Tangga
  ctx.textAlign = "center";
  for (const sName of DATA.stairs) {
    const [sx, sy] = DATA.stair_xy[sName];
    const isIdle = scenData.stair_count[sName] === 0;
    ctx.fillStyle = isIdle ? "#fee2e2" : "#f1f5f9";
    ctx.strokeStyle = isIdle ? "#dc2626" : "#64748b";
    ctx.lineWidth = 2;
    ctx.fillRect(sx - 44, sy - 24, 88, 48);
    ctx.strokeRect(sx - 44, sy - 24, 88, 48);
    ctx.fillStyle = isIdle ? "#991b1b" : "#0f172a";
    ctx.font = "bold 12px system-ui, sans-serif";
    ctx.fillText(`T. ${sName}`, sx, sy - 4);
    ctx.font = "11px system-ui, sans-serif";
    ctx.fillStyle = isIdle ? "#dc2626" : "#475569";
    ctx.fillText(isIdle ? "0 org (Kosong)" : `${scenData.stair_count[sName]} org`, sx, sy + 13);
  }

  ctx.restore();
}
