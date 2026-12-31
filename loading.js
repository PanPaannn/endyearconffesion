const soundwave = document.getElementById("soundwave");

const barHeights = [
  8, 16, 30, 18, 12, 34, 52, 32, 20, 14,
  10, 18, 12, 36, 60, 82, 62, 38, 14, 24,
  36, 48, 32, 18, 10, 14, 26, 46, 68, 42,
  24, 14, 18, 30, 16, 22, 18, 28, 36, 26
];

barHeights.forEach((height, index) => {
  const bar = document.createElement("div");
  bar.classList.add("bar");
  bar.style.height = `${height}px`;

  const speed = (0.45 + (index % 5) * 0.12).toFixed(2);
  const delay = (index * 0.05).toFixed(2);

  bar.style.setProperty("--speed", `${speed}s`);
  bar.style.setProperty("--delay", `${delay}s`);

  soundwave.appendChild(bar);
});

// Otomatis pindah ke page2.html setelah 4 detik
setTimeout(() => {
  window.parent.postMessage({ goTo: "page2.html" }, "*");
}, 2000);