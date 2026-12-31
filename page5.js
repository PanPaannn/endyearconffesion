const sparklesLayer = document.getElementById("sparkles-layer");
const stages = Array.from(document.querySelectorAll(".outro-stage"));
const controlsEl = document.getElementById("controls");
const prevBtn = document.getElementById("prev-btn");
const nextBtn = document.getElementById("next-btn");

const inIframe = window.self !== window.top;
const totalStages = stages.length;
let currentStage = 1;
let isSwitching = false;
let isLeaving = false;
let revealTimers = [];

function goToPage(url, transition = "fade") {
  if (isLeaving) return;
  isLeaving = true;
  if (inIframe) {
    window.parent.postMessage({ goTo: url, transition }, "*");
  } else {
    window.location.href = url;
  }
}

// 1. Buat efek warm sparkles (bokeh naik + bintang kecil berkedip)
function createWarmSparkles() {
  if (!sparklesLayer) return;

  for (let i = 0; i < 24; i++) {
    const orb = document.createElement("span");
    orb.className = "spark-orb";
    const size = Math.random() * 6 + 3;
    orb.style.width = `${size}px`;
    orb.style.height = `${size}px`;
    orb.style.left = `${Math.random() * 100}%`;
    orb.style.animationDuration = `${Math.random() * 11 + 10}s`;
    orb.style.animationDelay = `-${Math.random() * 16}s`;
    orb.style.setProperty("--max-op", (Math.random() * 0.45 + 0.25).toFixed(2));
    orb.style.setProperty("--drift", `${(Math.random() - 0.5) * 75}px`);
    sparklesLayer.appendChild(orb);
  }

  for (let i = 0; i < 18; i++) {
    const star = document.createElement("span");
    star.className = "spark-star";
    star.textContent = "✦";
    star.style.left = `${Math.random() * 96 + 2}%`;
    star.style.top = `${Math.random() * 92 + 4}%`;
    star.style.fontSize = `${Math.random() * 9 + 7}px`;
    star.style.animationDuration = `${Math.random() * 3.5 + 2.8}s`;
    star.style.animationDelay = `-${Math.random() * 6}s`;
    star.style.setProperty("--max-op", (Math.random() * 0.55 + 0.3).toFixed(2));
    sparklesLayer.appendChild(star);
  }
}

// Percikan lembut saat klik/tap layar (selain tombol)
document.addEventListener("click", (e) => {
  if (e.target.closest("button")) return;
  for (let i = 0; i < 4; i++) {
    const sp = document.createElement("span");
    sp.className = "click-spark";
    sp.textContent = "✦";
    sp.style.left = `${e.clientX}px`;
    sp.style.top = `${e.clientY}px`;
    sp.style.fontSize = `${Math.random() * 7 + 8}px`;
    sp.style.setProperty("--tx", `${(Math.random() - 0.5) * 60}px`);
    sp.style.setProperty("--ty", `${-Math.random() * 45 - 10}px`);
    document.body.appendChild(sp);
    setTimeout(() => sp.remove(), 950);
  }
});

function clearRevealTimers() {
  revealTimers.forEach((t) => clearTimeout(t));
  revealTimers = [];
}

function updateButtons() {
  if (currentStage === 1) {
    prevBtn.textContent = "← kembali";
    nextBtn.textContent = "lanjut →";
  } else if (currentStage < totalStages) {
    prevBtn.textContent = "← sebelumnya";
    nextBtn.textContent = "lanjut →";
  } else {
    prevBtn.textContent = "← sebelumnya";
    nextBtn.textContent = "↺ putar dari awal";
  }
}

// Munculkan baris teks bertahap sesuai tahap aktif
function revealStageLines(stageEl, baseDelay = 150) {
  clearRevealTimers();
  const lines = stageEl.querySelectorAll(".reveal-line");
  lines.forEach((el) => el.classList.remove("is-visible"));

  let lastDelay = baseDelay;

  lines.forEach((el, idx) => {
    let delay;
    if (currentStage < totalStages) {
      // Tahap 1, 2, 3: ornamen lalu paragraf
      delay = baseDelay + idx * 500;
    } else {
      // Tahap 4 (penutup): ornamen -> kalimat terakhir -> jeda sedikit -> "happy new year."
      delay = idx === 0 ? baseDelay : baseDelay + 500 + (idx - 1) * 1350;
    }
    lastDelay = delay;

    const t = setTimeout(() => {
      el.classList.add("is-visible");
    }, delay);
    revealTimers.push(t);
  });

  const ctrlTimer = setTimeout(() => {
    updateButtons();
    controlsEl.classList.add("show");
    isSwitching = false;
  }, lastDelay + 700);
  revealTimers.push(ctrlTimer);
}

// Pindah mulus antar Tahap 1, 2, 3, dan 4
function goToStage(targetStage) {
  if (isSwitching || currentStage === targetStage) return;
  if (targetStage < 1 || targetStage > totalStages) return;

  isSwitching = true;
  controlsEl.classList.remove("show");

  const fromEl = stages[currentStage - 1];
  const toEl = stages[targetStage - 1];

  fromEl.classList.remove("is-active");
  currentStage = targetStage;

  setTimeout(() => {
    toEl.classList.add("is-active");
    revealStageLines(toEl, 250);
  }, 650);
}

// Mulai otomatis saat Page 5 dibuka
createWarmSparkles();

window.addEventListener("load", () => {
  const startDelay = inIframe ? 350 : 200;
  isSwitching = true;
  revealStageLines(stages[0], startDelay);
});

prevBtn.addEventListener("click", () => {
  if (isSwitching || isLeaving) return;
  if (currentStage > 1) {
    goToStage(currentStage - 1);
  } else {
    goToPage("page4.html", "fast-fade");
  }
});

nextBtn.addEventListener("click", () => {
  if (isSwitching || isLeaving) return;
  if (currentStage < totalStages) {
    goToStage(currentStage + 1);
  } else {
    goToPage("page1.html", "fade");
  }
});