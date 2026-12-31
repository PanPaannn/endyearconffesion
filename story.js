const textEl = document.getElementById("story-text");
const nextBtn = document.getElementById("next-btn");

const fullText = textEl.dataset.text;
const nextPage = nextBtn.dataset.next;

let charIndex = 0;
let isFinished = false;
let typingTimer;

function typeWriter() {
  if (charIndex < fullText.length) {
    textEl.innerHTML = fullText.slice(0, charIndex + 1) + '<span class="cursor"></span>';
    charIndex++;
    typingTimer = setTimeout(typeWriter, 45); // Kecepatan ketik (makin kecil makin cepat)
  } else {
    finishTyping();
  }
}

function finishTyping() {
  if (isFinished) return;
  isFinished = true;
  clearTimeout(typingTimer);
  textEl.innerHTML = fullText + '<span class="cursor"></span>';
  nextBtn.classList.add("show");
}

// Mulai ngetik setelah jeda 0.6 detik biar transisi dissolve selesai dulu
setTimeout(typeWriter, 600);

// Klik di mana aja saat masih ngetik -> langsung selesaikan teks
document.body.addEventListener("click", (e) => {
  if (!isFinished && e.target !== nextBtn) {
    finishTyping();
  }
});

// Klik tombol Next -> pindah halaman pakai transisi dissolve
let alreadyClicked = false;
nextBtn.addEventListener("click", () => {
  if (alreadyClicked) return;
  alreadyClicked = true;
  window.parent.postMessage({ goTo: nextPage }, "*");
});