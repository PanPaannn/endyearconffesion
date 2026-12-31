// =========================================================
// DAFTAR GAMBAR BUNGA PNG KAMU (Pastikan huruf besar/kecil sama persis dengan di GitHub!)
// =========================================================
const FLOWER_IMAGES = [
  "bunga1.png",
  "bunga2.png",
  "bunga3.png",
  "bunga4.png",
  "bunga5.png",
  "bunga6.png"
];

// Aset Page 4 ikut di-preload diam-diam supaya pas pindah tidak telat muncul
const NEXT_PAGE_ASSETS = [
  "disc.png",
  "airmail-paper.png",
  "corner-flower.png"
];

const NEXT_PAGE = "page4.html";
const BLOOM_DURATION = 2200; // Lama spiral mekar mengisi layar (ms)
const HOLD_BEFORE_FADE = 650; // Jeda saat layar sudah penuh bunga sebelum fade (ms)

// Simpan URL siap pakai (Blob URL di memori agar tidak request ulang ke server Vercel)
const readyFlowerUrls = [...FLOWER_IMAGES];
const preloadedFlowerCache = [];

async function preloadSingleFlower(src, index) {
  let finalSrc = src;

  // Unduh sekali ke memori browser agar 200+ kelopak tampil instan tanpa delay jaringan
  try {
    const res = await fetch(src, { cache: "force-cache" });
    if (res.ok) {
      const blob = await res.blob();
      finalSrc = URL.createObjectURL(blob);
      readyFlowerUrls[index] = finalSrc;
    }
  } catch (_) {
    // Fallback otomatis ke path biasa jika dibuka lokal via file://
  }

  return new Promise((resolve) => {
    const img = new Image();
    img.decoding = "sync";
    img.src = finalSrc;

    const finish = () => {
      if (img.decode) {
        img.decode().then(resolve).catch(resolve);
      } else {
        resolve();
      }
    };

    if (img.complete) {
      finish();
    } else {
      img.onload = finish;
      img.onerror = resolve;
    }

    preloadedFlowerCache.push(img);
  });
}

// Jalankan preload segera saat Page 3 dibuka
const flowersReady = Promise.all(
  FLOWER_IMAGES.map((src, idx) => preloadSingleFlower(src, idx))
);

// Preload ringan aset Page 4 di background
window.addEventListener("load", () => {
  NEXT_PAGE_ASSETS.forEach((src) => {
    const img = new Image();
    img.src = src;
  });
});

const progressBar = document.getElementById("progress-bar");
const progressTrack = document.querySelector(".scroll-progress-track");
const scrollHint = document.getElementById("scroll-hint");
const scrapbookCanvas = document.getElementById("scrapbook-canvas");
const mailLayer = document.querySelector(".mail-layer");
const bottomNav = document.getElementById("bottom-nav");
const prevBtn = document.getElementById("prev-btn");
const nextBtn = document.getElementById("next-btn");
const cameraSticker = document.getElementById("camera-sticker");
const cameraFlash = document.getElementById("camera-flash");

const mailOverlay = document.getElementById("mail-scene-overlay");
const envelopeStage = document.getElementById("envelope-stage");
const flowerVortex = document.getElementById("flower-vortex");

const inIframe = window.self !== window.top;
let isLeaving = false;
let isAnimatingTransition = false;

function goToPage(url, transition = "fade") {
  if (isLeaving) return;
  isLeaving = true;
  if (inIframe) {
    window.parent.postMessage({ goTo: url, transition }, "*");
  } else {
    window.location.href = url;
  }
}

// 1. Progress bar & petunjuk scroll
window.addEventListener("scroll", () => {
  if (isAnimatingTransition) return;

  const scrollTop = window.scrollY;
  const maxScroll = document.documentElement.scrollHeight - window.innerHeight;

  if (maxScroll > 0) {
    const percent = Math.min((scrollTop / maxScroll) * 100, 100);
    progressBar.style.width = `${percent}%`;
  }

  scrollHint.classList.toggle("hidden", scrollTop > 70);
});

// 2. Scroll reveal scrapbook
const revealItems = document.querySelectorAll(".reveal-on-scroll, .para");
const revealObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        revealObserver.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.15, rootMargin: "0px 0px -40px 0px" }
);
revealItems.forEach((el) => revealObserver.observe(el));

// 3. Efek flash kamera
if (cameraSticker) {
  cameraSticker.addEventListener("click", () => {
    cameraFlash.classList.add("flash-active");
    setTimeout(() => cameraFlash.classList.remove("flash-active"), 80);
  });
}

// 4. Munculkan tombol navigasi saat sampai bawah scrapbook
if (bottomNav) {
  const navObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) bottomNav.classList.add("show");
      });
    },
    { threshold: 0.2 }
  );
  navObserver.observe(bottomNav);
}

// 5. Hitung posisi awal amplop persis menempel di atas stiker mail Page 3
function getMailStartTransform() {
  const rect = mailLayer.getBoundingClientRect();
  const startCenterX = rect.left + rect.width / 2;
  const startCenterY = rect.top + rect.height / 2;

  const dx = startCenterX - window.innerWidth / 2;
  const dy = startCenterY - window.innerHeight / 2;

  const targetWidth = envelopeStage.offsetWidth || 320;
  const startWidth = mailLayer.offsetWidth || rect.width;
  const scale = startWidth / targetWidth;

  const startRot =
    getComputedStyle(mailLayer).getPropertyValue("--rot").trim() || "-8deg";

  return `translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px)) rotate(${startRot}) scale(${scale})`;
}

// 6. Buat & jalankan efek bunga mekar spiral penuh & rapat menutup seluruh layar
async function startFlowerSpiralBloom() {
  // Tunggu semua gambar bunga benar-benar terunduh & siap gambar (maks tunggu 4 detik)
  await Promise.race([
    flowersReady,
    new Promise((resolve) => setTimeout(resolve, 4000))
  ]);

  flowerVortex.innerHTML = "";
  envelopeStage.classList.add("is-blooming");
  flowerVortex.classList.add("is-spinning");

  const w = window.innerWidth;
  const h = window.innerHeight;
  const halfW = w / 2;
  const halfH = h / 2;

  // Ukuran dasar bunga dibesarkan supaya kelopak saling tumpang tindih & rapat
  const baseSize = Math.max(220, Math.min(410, Math.hypot(w, h) * 0.21));
  const maxRadius = Math.hypot(halfW, halfH) + baseSize * 0.55;

  // Samakan dengan sudut putar vortexSpin di page3.css (22deg)
  const spinCheckAngles = [0, 11, 22].map((deg) => (deg * Math.PI) / 180);
  const margin = baseSize * 0.55;

  // Cek apakah titik bunga terlihat di layar saat awal, tengah, maupun akhir putaran
  function isVisibleDuringSpin(x, y) {
    return spinCheckAngles.some((rad) => {
      const rx = x * Math.cos(rad) - y * Math.sin(rad);
      const ry = x * Math.sin(rad) + y * Math.cos(rad);
      return Math.abs(rx) <= halfW + margin && Math.abs(ry) <= halfH + margin;
    });
  }

  // Titik spiral Golden Angle padat (260 titik)
  const goldenAngle = 137.508 * (Math.PI / 180);
  const totalSamples = 260;
  const points = [];

  for (let i = 0; i < totalSamples; i++) {
    const progress = i / (totalSamples - 1);
    const radius = maxRadius * Math.sqrt(progress);
    const angle = i * goldenAngle;

    const x = Math.cos(angle) * radius;
    const y = Math.sin(angle) * radius;

    if (isVisibleDuringSpin(x, y)) {
      points.push({ x, y, progress });
    }
  }

  let lastImgIndex = -1;
  const fragment = document.createDocumentFragment();
  const flowerNodes = [];

  points.forEach((pt, idx) => {
    let imgIndex = Math.floor(Math.random() * readyFlowerUrls.length);
    if (readyFlowerUrls.length > 1 && imgIndex === lastImgIndex) {
      imgIndex = (imgIndex + 1) % readyFlowerUrls.length;
    }
    lastImgIndex = imgIndex;

    const img = document.createElement("img");
    img.src = readyFlowerUrls[imgIndex];
    img.alt = "";
    img.loading = "eager";
    img.decoding = "sync";
    img.className = "flower-item";

    // Ukuran minimum dinaikkan biar tidak ada lubang kecil di tengah
    const scaleJitter = 0.9 + Math.random() * 0.3;
    const size = Math.round(baseSize * (0.85 + pt.progress * 0.35) * scaleJitter);
    const endRot = Math.round((Math.random() - 0.5) * 320);
    const startRot = endRot - (35 + Math.round(Math.random() * 35));

    img.style.setProperty("--size", `${size}px`);
    img.style.setProperty("--start-x", `${(pt.x * 0.2).toFixed(1)}px`);
    img.style.setProperty("--start-y", `${(pt.y * 0.2).toFixed(1)}px`);
    img.style.setProperty("--end-x", `${pt.x.toFixed(1)}px`);
    img.style.setProperty("--end-y", `${pt.y.toFixed(1)}px`);
    img.style.setProperty("--start-rot", `${startRot}deg`);
    img.style.setProperty("--end-rot", `${endRot}deg`);
    img.style.zIndex = idx + 1;

    fragment.appendChild(img);
    flowerNodes.push(img);
  });

  flowerVortex.appendChild(fragment);

  // Pastikan posisi awal sudah terbaca browser sebelum mulai animasi mekar
  void flowerVortex.offsetWidth;

  requestAnimationFrame(() => {
    flowerNodes.forEach((node, idx) => {
      const ratio = idx / Math.max(flowerNodes.length - 1, 1);
      const delay = Math.round(Math.pow(ratio, 0.88) * BLOOM_DURATION);
      setTimeout(() => {
        node.classList.add("is-bloomed");
      }, delay);
    });

    setTimeout(() => {
      goToPage(NEXT_PAGE, "fade");
    }, BLOOM_DURATION + 850 + HOLD_BEFORE_FADE);
  });
}

// 7. Jalankan rangkaian: scrapbook gelap -> amplop ke tengah -> bunga spiral mekar
function startEnvelopeToFlowers() {
  if (isAnimatingTransition || isLeaving) return;
  isAnimatingTransition = true;

  envelopeStage.classList.add("no-transition");
  envelopeStage.style.transform = getMailStartTransform();

  mailOverlay.classList.add("is-visible");
  mailLayer.classList.add("is-flying");
  document.body.classList.add("lock-scroll");

  requestAnimationFrame(() => {
    requestAnimationFrame(() => {
      envelopeStage.classList.remove("no-transition");
      envelopeStage.style.transform = "";

      mailOverlay.classList.add("is-centered");
      scrapbookCanvas.classList.add("is-faded-out");
      if (progressTrack) progressTrack.classList.add("is-faded-out");
      scrollHint.classList.add("hidden");

      // Setelah amplop sampai di tengah (1.05s) + jeda singkat, mulai semburan spiral bunga
      setTimeout(() => {
        startFlowerSpiralBloom();
      }, 1250);
    });
  });
}

// Tombol kembali di scrapbook -> slide-up ke Page 2
if (prevBtn) {
  prevBtn.addEventListener("click", () => {
    goToPage("page2.html", "slide-up");
  });
}

// Tombol lanjut & stiker mail -> mulai transisi amplop + spiral bunga
if (nextBtn) nextBtn.addEventListener("click", startEnvelopeToFlowers);

if (mailLayer) {
  mailLayer.style.cursor = "pointer";
  mailLayer.addEventListener("click", startEnvelopeToFlowers);
}