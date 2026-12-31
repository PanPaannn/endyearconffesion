const cards = Array.from(document.querySelectorAll(".note-card"));
const controlsEl = document.querySelector(".controls");
const counterEl = document.getElementById("note-counter");
const hintEl = document.getElementById("note-hint");
const resetBtn = document.getElementById("reset-btn");
const nextPageBtn = document.getElementById("next-page-btn");

let currentIndex = 0;
let isLeaving = false;
let isBusy = true;

function updateUI() {
  counterEl.textContent = `${currentIndex + 1} / ${cards.length}`;

  if (currentIndex === cards.length - 1) {
    hintEl.textContent = "klik tombol lanjut pas udah selesai baca";
  } else {
    hintEl.textContent = "klik kertas buat lihat note berikutnya";
  }

  if (currentIndex > 0) {
    resetBtn.classList.add("show");
  } else {
    resetBtn.classList.remove("show");
  }
}

// Animasi kertas jatuh bertumpuk dari paling bawah (note 4) ke paling atas (note 1)
function dealCards() {
  isBusy = true;
  cards.forEach((card) => card.classList.remove("is-top"));

  const reversedCards = [...cards].reverse();

  reversedCards.forEach((card, i) => {
    setTimeout(() => {
      card.classList.add("is-dealt");
    }, 450 + i * 240); // Jeda 450ms biar dissolve selesai dulu, lalu tiap 240ms jatuh 1 kertas
  });

  const finishTime = 450 + reversedCards.length * 240 + 250;
  setTimeout(() => {
    cards[0].classList.add("is-top");
    controlsEl.classList.add("show");
    isBusy = false;
  }, finishTime);
}

cards.forEach((card, index) => {
  card.addEventListener("click", () => {
    if (isBusy) return;
    if (index !== currentIndex) return;
    if (index === cards.length - 1) return;

    const flyClass = index % 2 === 0 ? "fly-left" : "fly-right";
    card.classList.remove("is-top");
    card.classList.add(flyClass);

    currentIndex++;
    cards[currentIndex].classList.add("is-top");
    updateUI();
  });
});

// Pas tombol ulang diklik, kertas balik numpuk satu per satu
resetBtn.addEventListener("click", () => {
  if (isBusy) return;
  isBusy = true;

  const flownCards = cards.slice(0, currentIndex).reverse();
  cards[currentIndex].classList.remove("is-top");

  flownCards.forEach((card, i) => {
    setTimeout(() => {
      card.classList.remove("fly-left", "fly-right");
    }, i * 140);
  });

  setTimeout(() => {
    currentIndex = 0;
    cards[0].classList.add("is-top");
    updateUI();
    isBusy = false;
  }, flownCards.length * 140 + 300);
});

nextPageBtn.addEventListener("click", (e) => {
  e.stopPropagation();
  if (isLeaving || isBusy) return;
  isLeaving = true;
  window.parent.postMessage({ goTo: "page3.html", transition: "slide-up" }, "*");
});

updateUI();
dealCards();