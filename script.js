// --- Main Countdown for the Oscars Party (March 14, 2027 at 8:00 PM) ---
const partyDate = new Date("March 14, 2027 20:00:00").getTime();

const daysEl = document.getElementById("days");
const hoursEl = document.getElementById("hours");
const minutesEl = document.getElementById("minutes");
const secondsEl = document.getElementById("seconds");
const countdownEl = document.getElementById("countdown");

function updateCountdown() {
  const now = new Date().getTime();
  const distance = partyDate - now;

  if (distance <= 0) {
    countdownEl.innerHTML =
      '<p style="font-family: Cormorant Garamond, serif; font-size: 1.8rem; color: #8c1d28; font-style: italic;">It\'s Showtime!</p>';
    clearInterval(timer);
    return;
  }

  const days = Math.floor(distance / (1000 * 60 * 60 * 24));
  const hours = Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
  const minutes = Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60));
  const seconds = Math.floor((distance % (1000 * 60)) / 1000);

  daysEl.textContent = String(days).padStart(2, "0");
  hoursEl.textContent = String(hours).padStart(2, "0");
  minutesEl.textContent = String(minutes).padStart(2, "0");
  secondsEl.textContent = String(seconds).padStart(2, "0");
}

updateCountdown();
const timer = setInterval(updateCountdown, 1000);

// --- Mini Countdown for Nominations (Jan 21, 2027 at 1:30 PM) ---
const nomineesDate = new Date("January 21, 2027 13:30:00").getTime();

const nomDaysEl = document.getElementById("nom-days");
const nomHoursEl = document.getElementById("nom-hours");
const nomMinutesEl = document.getElementById("nom-minutes");
const nomSecondsEl = document.getElementById("nom-seconds");
const nomineesCountdownEl = document.getElementById("nominees-countdown");

function updateNomineesCountdown() {
  const now = new Date().getTime();
  const distance = nomineesDate - now;

  if (distance <= 0) {
    nomineesCountdownEl.innerHTML =
      '<p style="font-family: Cormorant Garamond, serif; font-size: 1.25rem; color: #8c1d28; font-style: italic; margin: 0;">Nominees are out!</p>';
    clearInterval(nomineesTimer);
    return;
  }

  const days = Math.floor(distance / (1000 * 60 * 60 * 24));
  const hours = Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
  const minutes = Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60));
  const seconds = Math.floor((distance % (1000 * 60)) / 1000);

  nomDaysEl.textContent = String(days).padStart(2, "0");
  nomHoursEl.textContent = String(hours).padStart(2, "0");
  nomMinutesEl.textContent = String(minutes).padStart(2, "0");
  nomSecondsEl.textContent = String(seconds).padStart(2, "0");
}

updateNomineesCountdown();
const nomineesTimer = setInterval(updateNomineesCountdown, 1000);

// --- Confetti & Stars Celebration ---
function launchConfetti() {
  const layer = document.createElement("div");
  layer.className = "confetti-layer";
  document.body.appendChild(layer);

  // Your stationery palette: champagne gold, charcoal black, and subtle crimson
  const colors = ["#c49a3d", "#241f1c", "#e0be6c", "#111111", "#8c1d28"];
  const totalPieces = 75;

  for (let i = 0; i < totalPieces; i++) {
    const piece = document.createElement("span");
    const isStar = i % 3 === 0; // 1 in 3 pieces is a star
    const color = colors[Math.floor(Math.random() * colors.length)];

    piece.className = `confetti-piece ${isStar ? "star" : "rect"}`;
    if (isStar) {
      piece.textContent = "★";
      piece.style.color = color;
    } else {
      piece.style.backgroundColor = color;
    }

    piece.style.left = `${Math.random() * 100}%`;
    piece.style.setProperty("--duration", `${2.4 + Math.random() * 1.8}s`);
    piece.style.setProperty("--delay", `${Math.random() * 0.45}s`);
    piece.style.setProperty("--drift", `${(Math.random() - 0.5) * 180}px`);
    piece.style.setProperty(
      "--spin",
      `${(Math.random() > 0.5 ? 1 : -1) * (360 + Math.random() * 360)}deg`
    );

    layer.appendChild(piece);
  }

  setTimeout(() => layer.remove(), 5000);
}

// --- Best Picture Watchlist Tracker ---
document.addEventListener("DOMContentLoaded", () => {
  const posterCards = document.querySelectorAll("#watchlist .poster-card");
  const countEl = document.getElementById("watchlist-count");
  const fillEl = document.getElementById("watchlist-fill");
  const storageKey = "oscar_watchlist_2027";

  if (!posterCards.length || !countEl || !fillEl) return;

  let watched = [];
  try {
    watched = JSON.parse(localStorage.getItem(storageKey)) || [];
  } catch {
    watched = [];
  }

  function updateUI(shouldCelebrate = false) {
    const total = posterCards.length;
    let done = 0;

    posterCards.forEach((card) => {
      const title = card.querySelector(".poster-title")?.textContent.trim();
      const isWatched = watched.includes(title);
      card.classList.toggle("is-watched", isWatched);
      if (isWatched) done++;
    });

    countEl.textContent =
      done === total
        ? `${done} / ${total} — Ready for the Oscars!`
        : `${done} / ${total} Watched`;
    fillEl.style.width = `${(done / total) * 100}%`;

    if (shouldCelebrate && done === total) {
      launchConfetti();
    }
  }

  posterCards.forEach((card) => {
    card.addEventListener("click", () => {
      const title = card.querySelector(".poster-title")?.textContent.trim();
      if (!title) return;

      const wasComplete = watched.length === posterCards.length;

      if (watched.includes(title)) {
        watched = watched.filter((item) => item !== title);
      } else {
        watched.push(title);
      }

      localStorage.setItem(storageKey, JSON.stringify(watched));
      updateUI(!wasComplete && watched.length === posterCards.length);
    });
  });

  updateUI(false);
});