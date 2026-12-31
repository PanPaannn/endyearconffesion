const scene = document.getElementById("scene");
const mailCard2 = document.getElementById("mail-card-2");
const controlsEl = document.getElementById("controls");
const prevBtn = document.getElementById("prev-btn");
const nextBtn = document.getElementById("next-btn");

const inIframe = window.self !== window.top;
let currentSheet = 1;
let isAnimating = true;
let isLeaving = false;

function goToPage(url, transition = "fade") {
  if (isLeaving) return;
  isLeaving = true;
  if (inIframe) {
    window.parent.postMessage({ goTo: url, transition }, "*");
  } else {
    window.location.href = url;
  }
}

function updateButtons() {
  if (currentSheet === 1) {
    prevBtn.textContent = "← kembali";
    nextBtn.textContent = "lembar berikutnya →";
  } else {
    prevBtn.textContent = "← lembar sebelumnya";
    nextBtn.textContent = "lanjut →";
  }
}

// Tumpuk Lembar 2 di atas Lembar 1
function showSheet2() {
  if (isAnimating || currentSheet === 2) return;
  isAnimating = true;
  currentSheet = 2;

  mailCard2.classList.remove("is-leaving");
  void mailCard2.offsetWidth;
  mailCard2.classList.add("is-shown");
  updateButtons();

  setTimeout(() => {
    isAnimating = false;
  }, 560);
}

// Angkat Lembar 2 balik keluar supaya Lembar 1 terlihat lagi
function backToSheet1() {
  if (isAnimating || currentSheet === 1) return;
  isAnimating = true;
  currentSheet = 1;

  mailCard2.classList.remove("is-shown");
  void mailCard2.offsetWidth;
  mailCard2.classList.add("is-leaving");
  updateButtons();

  setTimeout(() => {
    mailCard2.classList.remove("is-leaving");
    isAnimating = false;
  }, 460);
}

// Mulai animasi 3 frame setelah transisi dari Page 3 selesai
window.addEventListener("load", () => {
  // Tunggu fade-in Page 4 cukup terang dulu supaya semua frame kelihatan jelas
  const startDelay = inIframe ? 1300 : 250;

  setTimeout(() => {
    scene.classList.add("is-entered");
  }, startDelay);

  setTimeout(() => {
    controlsEl.classList.add("show");
    isAnimating = false;
  }, startDelay + 1250);
});

prevBtn.addEventListener("click", () => {
  if (isAnimating || isLeaving) return;
  if (currentSheet === 2) {
    backToSheet1();
  } else {
    goToPage("page3.html", "fade");
  }
});

nextBtn.addEventListener("click", () => {
  if (isAnimating || isLeaving) return;
  if (currentSheet === 1) {
    showSheet2();
  } else {
    // Ganti "fast-fade" menjadi "instant" kalau mau pindah langsung tanpa fade sama sekali
    goToPage("page5.html", "fast-fade");
  }
});