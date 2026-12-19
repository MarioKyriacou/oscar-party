// --- Main Countdown for the Oscars Party (March 14, 2027 at 6:30 PM) ---
const partyDate = new Date("March 14, 2027 18:30:00").getTime();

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