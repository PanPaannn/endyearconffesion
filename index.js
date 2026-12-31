// Pengaman: cegah index.html kebuka dobel di dalam iframe
if (window.self !== window.top) {
  window.top.location.href = window.location.href;
}

let activeFrame = document.getElementById("frame-a");
let nextFrame = document.getElementById("frame-b");

const bgm = document.getElementById("bgm");
const playPauseBtn = document.getElementById("play-pause-btn");
const stopBtn = document.getElementById("stop-btn");
const muteBtn = document.getElementById("mute-btn");
const volumeSlider = document.getElementById("volume-slider");
const musicStatus = document.getElementById("music-status");

let isTransitioning = false;
const TRANSITION_DURATION = 850; // Harus sama dengan durasi 0.85s di index.css

// Sinkronkan ikon & teks status dengan kondisi audio
function updateMusicUI() {
  if (bgm.paused) {
    playPauseBtn.textContent = "▶";
    musicStatus.textContent = "Paused";
  } else {
    playPauseBtn.textContent = "❚❚";
    musicStatus.textContent = "Playing";
  }
  muteBtn.textContent = bgm.muted || bgm.volume === 0 ? "🔇" : "🔊";
}

bgm.addEventListener("play", updateMusicUI);
bgm.addEventListener("pause", updateMusicUI);

// Tombol Play / Pause
playPauseBtn.addEventListener("click", () => {
  if (bgm.paused) {
    bgm.play().catch((err) => console.log("Musik gagal diputar:", err));
  } else {
    bgm.pause();
  }
});

// Tombol Stop
stopBtn.addEventListener("click", () => {
  bgm.pause();
  bgm.currentTime = 0;
  updateMusicUI();
});

// Tombol Mute / Unmute
muteBtn.addEventListener("click", () => {
  bgm.muted = !bgm.muted;
  updateMusicUI();
});

// Slider Volume
volumeSlider.addEventListener("input", (e) => {
  bgm.volume = e.target.value;
  if (bgm.volume > 0 && bgm.muted) {
    bgm.muted = false;
  }
  updateMusicUI();
});

// Fungsi ganti halaman mulus pakai 2 iframe
// Fungsi ganti halaman mulus pakai 2 iframe
function navigateTo(url, transitionType) {
  if (isTransitioning) return;
  isTransitioning = true;

  const oldFrame = activeFrame;
  const incomingFrame = nextFrame;

  // Bersihkan semua class lama di iframe tujuan
  incomingFrame.classList.add("no-transition");
  incomingFrame.classList.remove(
    "is-hidden",
    "fade-out",
    "slide-to-top",
    "slide-to-bottom",
    "fast-transition"
  );

  // MODE INSTANT (langsung pindah tanpa fade)
  if (transitionType === "instant") {
    incomingFrame.addEventListener("load", () => {
      oldFrame.classList.add("no-transition", "is-hidden");
      oldFrame.classList.remove("is-active", "fast-transition");
      oldFrame.src = "about:blank";

      incomingFrame.classList.add("is-active");
      activeFrame = incomingFrame;
      nextFrame = oldFrame;
      isTransitioning = false;
    }, { once: true });

    incomingFrame.src = url;
    return;
  }

  // MODE SLIDE (langsung nyambung barengan tanpa jeda)
  if (transitionType === "slide-down" || transitionType === "slide-up") {
    const enterFrom = transitionType === "slide-down" ? "slide-to-top" : "slide-to-bottom";
    const exitTo = transitionType === "slide-down" ? "slide-to-bottom" : "slide-to-top";

    incomingFrame.classList.add("is-active", enterFrom);

    incomingFrame.addEventListener("load", () => {
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          oldFrame.classList.remove("no-transition");
          incomingFrame.classList.remove("no-transition");

          oldFrame.classList.add(exitTo);
          incomingFrame.classList.remove(enterFrom);

          setTimeout(() => {
            oldFrame.classList.add("no-transition", "is-hidden");
            oldFrame.classList.remove("is-active", exitTo);
            oldFrame.src = "about:blank";

            activeFrame = incomingFrame;
            nextFrame = oldFrame;
            isTransitioning = false;
          }, TRANSITION_DURATION + 50);
        });
      });
    }, { once: true });

    incomingFrame.src = url;
    return;
  }

  // MODE FADE & FAST-FADE
  const isFastFade = transitionType === "fast-fade";
  const fadeDuration = isFastFade ? 280 : TRANSITION_DURATION;

  oldFrame.classList.remove("no-transition");
  if (isFastFade) {
    oldFrame.classList.add("fast-transition");
    incomingFrame.classList.add("fast-transition");
  }
  oldFrame.classList.add("fade-out");
  incomingFrame.classList.add("fade-out");

  const waitFadeOut = new Promise((resolve) => setTimeout(resolve, fadeDuration));
  const waitLoad = new Promise((resolve) => {
    incomingFrame.addEventListener("load", resolve, { once: true });
  });

  incomingFrame.src = url;

  Promise.all([waitFadeOut, waitLoad]).then(() => {
    oldFrame.classList.add("no-transition", "is-hidden");
    oldFrame.classList.remove("is-active", "fade-out", "fast-transition");
    oldFrame.src = "about:blank";

    incomingFrame.classList.add("is-active");
    void incomingFrame.offsetWidth;

    requestAnimationFrame(() => {
      incomingFrame.classList.remove("no-transition", "fade-out");
      setTimeout(() => {
        incomingFrame.classList.remove("fast-transition");
      }, fadeDuration + 50);

      activeFrame = incomingFrame;
      nextFrame = oldFrame;
      isTransitioning = false;
    });
  });
}

// Terima perintah dari halaman di dalam iframe
window.addEventListener("message", (event) => {
  const data = event.data;

  if (data.playMusic) {
    if (bgm.paused) {
      bgm.play().catch((err) => console.log("Musik gagal diputar:", err));
    }
  }

  if (data.goTo) {
    navigateTo(data.goTo, data.transition || "fade");
  }
});

window.addEventListener("load", () => {
  const preloadImages = [
    "bg-page3.png",
    "front-mail.png",
    "back-mail.png",
    "hydrant.png",
    "browser.png",
    "camera.png",
    "bunga1.png", "bunga2.png", "bunga3.png",
    "bunga4.png", "bunga5.png", "bunga6.png",
    "disc.png",
    "airmail-paper.png",
    "corner-flower.png"
  ];

  // Mulai unduh diam-diam 1,5 detik setelah halaman pertama tampil
  setTimeout(() => {
    preloadImages.forEach((src) => {
      const img = new Image();
      img.src = src;
    });
  }, 1500);
});