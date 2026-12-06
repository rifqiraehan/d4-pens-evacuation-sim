mountUI();

const S1 = DATA.scenarios["K2.S1"];
const S3 = DATA.scenarios["K2.S3"];
const MAX_T = Math.max(S1.total, S3.total);

let simT = 0;
let playing = false;
let speed = 10;
let floorMode = "all";
let highlightS3 = false;
let lastTs = null;

const CORR_ROUTES = {};
for (const [k, pts] of Object.entries(DATA.corridor_routes)) {
  CORR_ROUTES[k] = prepRoute(pts);
}
const L1_ROUTES = {};
for (const [k, pts] of Object.entries(DATA.l1_routes)) {
  L1_ROUTES[k] = prepRoute(pts);
}

document.getElementById("totS1").textContent = S1.total.toFixed(1) + " s";
document.getElementById("totS3").textContent = S3.total.toFixed(1) + " s";
document.getElementById("diffSeed").textContent = `${Math.abs(S3.total - S1.total).toFixed(1)} s lebih cepat`;
document.getElementById("scrubber").max = MAX_T.toFixed(2);
document.getElementById("jmpS3").dataset.t = S3.total.toFixed(2);
document.getElementById("jmpS1").dataset.t = S1.total.toFixed(2);

function renderAll() {
  document.getElementById("clockTxt").textContent = `t = ${simT.toFixed(1)} s`;
  document.getElementById("scrubber").value = simT;
  renderScenario("cvS1", S1, "barsS1", "outS1", "progS1", "#d97706");
  renderScenario("cvS3", S3, "barsS3", "outS3", "progS3", "#059669");
  renderChart();
}

function tick(ts) {
  if (lastTs !== null && playing) {
    const dt = Math.min(0.1, Math.max(0, (ts - lastTs) / 1000));
    simT = Math.min(MAX_T, simT + dt * speed);
    if (simT >= MAX_T) {
      playing = false;
      document.getElementById("btnPlay").textContent = "Putar";
    }
    renderAll();
  }
  lastTs = ts;
  if (playing) requestAnimationFrame(tick);
}

function togglePlay() {
  if (simT >= MAX_T) simT = 0;
  playing = !playing;
  document.getElementById("btnPlay").textContent = playing ? "Jeda" : "Putar";
  lastTs = null;
  if (playing) requestAnimationFrame(tick);
}

function setGuideOpen(open) {
  const modal = document.getElementById("guideModal");
  modal.hidden = !open;
  if (open) {
    document.getElementById("btnGuideClose").focus();
  }
}

document.getElementById("btnPlay").addEventListener("click", togglePlay);
document.getElementById("btnReset").addEventListener("click", () => {
  playing = false;
  simT = 0;
  document.getElementById("btnPlay").textContent = "Putar";
  renderAll();
});
document.getElementById("scrubber").addEventListener("input", (e) => {
  playing = false;
  document.getElementById("btnPlay").textContent = "Putar";
  simT = Number(e.target.value);
  renderAll();
});
document.querySelectorAll(".spd").forEach((b) => b.addEventListener("click", () => {
  document.querySelectorAll(".spd").forEach((x) => x.classList.remove("active"));
  b.classList.add("active");
  speed = Number(b.dataset.spd);
}));
document.querySelectorAll(".jmp").forEach((b) => b.addEventListener("click", () => {
  playing = false;
  document.getElementById("btnPlay").textContent = "Putar";
  simT = Math.min(MAX_T, Number(b.dataset.t));
  renderAll();
}));
document.querySelectorAll(".flbtn").forEach((b) => b.addEventListener("click", () => {
  document.querySelectorAll(".flbtn").forEach((x) => x.classList.remove("active"));
  b.classList.add("active");
  floorMode = b.dataset.fl;
  renderAll();
}));
document.getElementById("btnHighlight").addEventListener("click", (e) => {
  highlightS3 = !highlightS3;
  e.target.classList.toggle("warn-active", highlightS3);
  renderAll();
});
document.getElementById("chart").addEventListener("click", (e) => {
  const cv = e.currentTarget;
  const rect = cv.getBoundingClientRect();
  const padL = 58, padR = 18;
  const x = e.clientX - rect.left - cv.clientLeft;
  const u = Math.max(0, Math.min(1, (x - padL) / (cv.clientWidth - padL - padR)));
  playing = false;
  document.getElementById("btnPlay").textContent = "Putar";
  simT = u * MAX_T;
  renderAll();
});
document.getElementById("btnGuide").addEventListener("click", () => setGuideOpen(true));
document.getElementById("btnGuideClose").addEventListener("click", () => setGuideOpen(false));
document.getElementById("guideModal").addEventListener("click", (e) => {
  if (e.target.id === "guideModal") setGuideOpen(false);
});
window.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && !document.getElementById("guideModal").hidden) {
    setGuideOpen(false);
    return;
  }
  if (e.code === "Space" && e.target.tagName !== "BUTTON") {
    e.preventDefault();
    togglePlay();
  } else if (e.key === "r" || e.key === "R") {
    playing = false;
    simT = 0;
    document.getElementById("btnPlay").textContent = "Putar";
    renderAll();
  }
});
window.addEventListener("resize", renderAll);

window.__SIM_DEBUG__ = {
  getState: () => ({
    t: simT,
    playing,
    floorMode,
    highlightS3,
    modalOpen: !document.getElementById("guideModal").hidden,
    totals: { "K2.S1": S1.total, "K2.S3": S3.total },
    stairCount: { "K2.S1": S1.stair_count, "K2.S3": S3.stair_count },
  }),
};

renderAll();
