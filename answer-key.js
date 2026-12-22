const CATEGORIES = [
  "Best Picture",
  "Best Director",
  "Best Actor",
  "Best Actress",
  "Supporting Actor",
  "Supporting Actress",
  "Best Casting",
  "Original Screenplay",
  "Adapted Screenplay",
  "Animated Feature",
  "International Feature",
  "Documentary Feature",
  "Documentary Short",
  "Live Action Short",
  "Animated Short",
  "Original Score",
  "Original Song",
  "Sound",
  "Production Design",
  "Cinematography",
  "Makeup & Hairstyling",
  "Costume Design",
  "Film Editing",
  "Visual Effects"
];

const STORAGE_KEY = "oscar_answer_key_2027";

let state = {
  guests: ["Mario"],
  winners: {}, // { "Best Picture": "Film Title" }
  points: {},  // { "Best Picture": ["Mario"] }
  picks: {}    // { "Mario": { "Best Picture": "Film Title" } }
};

function loadState() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    if (saved && Array.isArray(saved.guests)) {
      state = {
        guests: saved.guests,
        winners: saved.winners || {},
        points: saved.points || {},
        picks: saved.picks || {}
      };
    }
  } catch {
    // keep default state
  }
}

function saveState() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

function renderLeaderboard() {
  const listEl = document.getElementById("leaderboard-list");
  if (!listEl) return;

  const totals = state.guests.map((guest) => {
    let score = 0;
    CATEGORIES.forEach((cat) => {
      if ((state.points[cat] || []).includes(guest)) score++;
    });
    return { guest, score };
  });

  totals.sort((a, b) => b.score - a.score);
  const topScore = totals.length ? totals[0].score : 0;

  listEl.innerHTML = totals.length
    ? totals
        .map((item, idx) => {
          const isLeader = topScore > 0 && item.score === topScore;
          const safeGuest = item.guest.replace(/"/g, "&quot;");
          return `
            <div class="leader-pill ${isLeader ? "is-leader" : ""}">
              <span class="leader-rank">${isLeader ? "★" : `#${idx + 1}`}</span>
              <span>${item.guest}</span>
              <span class="leader-score">${item.score}</span>
              <button
                type="button"
                class="leader-remove-btn"
                data-guest="${safeGuest}"
                title="Remove ${safeGuest}"
                aria-label="Remove ${safeGuest}"
              >&times;</button>
            </div>
          `;
        })
        .join("")
    : `<span class="ak-status">Add guests below to start tracking</span>`;

  // Wire remove buttons
  listEl.querySelectorAll(".leader-remove-btn").forEach((btn) => {
    btn.addEventListener("click", (e) => {
      e.stopPropagation();
      const guestToRemove = btn.dataset.guest;
      if (!confirm(`Remove "${guestToRemove}" and their picks?`)) return;

      state.guests = state.guests.filter((g) => g !== guestToRemove);
      if (state.picks) delete state.picks[guestToRemove];
      CATEGORIES.forEach((cat) => {
        if (state.points[cat]) {
          state.points[cat] = state.points[cat].filter((g) => g !== guestToRemove);
        }
      });

      saveState();
      renderLeaderboard();
      renderCategories();
    });
  });
}

function autoScoreCategory(cat) {
  const winner = (state.winners[cat] || "").trim().toLowerCase();
  if (!winner) {
    state.points[cat] = [];
    return;
  }
  if (!state.picks) return;

  const matched = [];
  state.guests.forEach((guest) => {
    const pick = ((state.picks[guest] || {})[cat] || "").trim().toLowerCase();
    if (pick && pick === winner) matched.push(guest);
  });
  state.points[cat] = matched;
}

function renderCategories() {
  const container = document.getElementById("ak-categories");
  if (!container) return;

  container.innerHTML = "";

  CATEGORIES.forEach((cat) => {
    const winnerText = state.winners[cat] || "";
    const awarded = state.points[cat] || [];
    const hasWinner = winnerText.trim().length > 0 || awarded.length > 0;

    // Collect official nominees from nominees.js first
    const optionsSet = new Set(
      (window.OSCAR_NOMINEES && window.OSCAR_NOMINEES[cat]) || []
    );

    // Also include any picks from the imported CSV (in case of extras)
    if (state.picks) {
      state.guests.forEach((g) => {
        const pick = (state.picks[g] || {})[cat];
        if (pick && pick.trim()) optionsSet.add(pick.trim());
      });
    }
    if (winnerText && winnerText.trim()) optionsSet.add(winnerText.trim());
    const options = Array.from(optionsSet).sort();

    const card = document.createElement("article");
    card.className = `ak-card ${hasWinner ? "has-winner" : ""}`;

    card.innerHTML = `
      <div class="ak-header">
        <h3 class="ak-title">${cat}</h3>
        <span class="ak-status">${hasWinner ? "Announced" : "Pending"}</span>
      </div>
      <div class="ak-winner-row">
        <select class="ak-winner-input ak-winner-select" data-cat="${cat}">
          <option value="">-- Select Official Winner --</option>
          ${options
            .map(
              (opt) =>
                `<option value="${opt.replace(/"/g, "&quot;")}" ${
                  opt === winnerText ? "selected" : ""
                }>${opt}</option>`
            )
            .join("")}
          <option value="__OTHER__">+ Other (nobody picked)</option>
        </select>
      </div>
      <div class="ak-guest-list">
        ${state.guests
          .map((guest) => {
            const gotPoint = awarded.includes(guest);
            const missed = hasWinner && !gotPoint;
            return `
              <button
                type="button"
                class="ak-guest-chip ${gotPoint ? "got-point" : ""} ${missed ? "missed" : ""}"
                data-cat="${cat}"
                data-guest="${guest}"
              >
                ${gotPoint ? "✓ " : ""}${guest}
              </button>
            `;
          })
          .join("")}
      </div>
    `;

    container.appendChild(card);
  });

  // Wire winner dropdowns
  container.querySelectorAll(".ak-winner-input").forEach((select) => {
    select.addEventListener("change", (e) => {
      const cat = e.target.dataset.cat;
      let val = e.target.value;

      if (val === "__OTHER__") {
        const custom = prompt(`Enter the actual winner for ${cat}:`);
        if (custom && custom.trim()) {
          val = custom.trim();
          state.winners[cat] = val;
          autoScoreCategory(cat);
          saveState();
          renderLeaderboard();
          renderCategories();
          return;
        } else {
          e.target.value = state.winners[cat] || "";
          return;
        }
      }

      state.winners[cat] = val;
      autoScoreCategory(cat);
      saveState();
      renderLeaderboard();

      const card = e.target.closest(".ak-card");
      const awarded = state.points[cat] || [];
      const hasVal = val.trim().length > 0 || awarded.length > 0;
      card.classList.toggle("has-winner", hasVal);
      card.querySelector(".ak-status").textContent = hasVal ? "Announced" : "Pending";

      card.querySelectorAll(".ak-guest-chip").forEach((btn) => {
        const guest = btn.dataset.guest;
        const gotPoint = awarded.includes(guest);
        const missed = hasVal && !gotPoint;
        btn.classList.toggle("got-point", gotPoint);
        btn.classList.toggle("missed", missed);
        btn.textContent = `${gotPoint ? "✓ " : ""}${guest}`;
      });
    });
  });

  // Wire guest point chips (manual override)
  container.querySelectorAll(".ak-guest-chip").forEach((btn) => {
    btn.addEventListener("click", () => {
      const { cat, guest } = btn.dataset;
      if (!state.points[cat]) state.points[cat] = [];
      if (state.points[cat].includes(guest)) {
        state.points[cat] = state.points[cat].filter((g) => g !== guest);
      } else {
        state.points[cat].push(guest);
      }
      saveState();
      renderLeaderboard();
      renderCategories();
    });
  });
}

// --- Import Formspree CSV ---
function parseCSV(text) {
  const rows = [];
  let row = [];
  let cell = "";
  let inQuotes = false;

  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    const next = text[i + 1];

    if (ch === '"' && inQuotes && next === '"') {
      cell += '"';
      i++;
    } else if (ch === '"') {
      inQuotes = !inQuotes;
    } else if (ch === "," && !inQuotes) {
      row.push(cell.trim());
      cell = "";
    } else if ((ch === "\n" || ch === "\r") && !inQuotes) {
      if (cell.length || row.length) {
        row.push(cell.trim());
        rows.push(row);
        row = [];
        cell = "";
      }
      if (ch === "\r" && next === "\n") i++;
    } else {
      cell += ch;
    }
  }
  if (cell.length || row.length) {
    row.push(cell.trim());
    rows.push(row);
  }
  return rows;
}

document.addEventListener("DOMContentLoaded", () => {
  loadState();
  renderLeaderboard();
  renderCategories();

  const inputEl = document.getElementById("new-guest-input");
  const addBtn = document.getElementById("add-guest-btn");
  const resetBtn = document.getElementById("reset-scores-btn");
  const importBtn = document.getElementById("csv-import-btn");
  const importInput = document.getElementById("csv-import-input");

  function addGuest() {
    const name = inputEl.value.trim();
    if (!name || state.guests.includes(name)) return;
    state.guests.push(name);
    inputEl.value = "";
    saveState();
    renderLeaderboard();
    renderCategories();
  }

  addBtn.addEventListener("click", addGuest);
  inputEl.addEventListener("keydown", (e) => {
    if (e.key === "Enter") addGuest();
  });

  resetBtn.addEventListener("click", () => {
    if (!confirm("Clear all winners and scores? Guest names will be kept.")) return;
    state.winners = {};
    state.points = {};
    saveState();
    renderLeaderboard();
    renderCategories();
  });

  if (importBtn && importInput) {
    importBtn.addEventListener("click", () => importInput.click());

    importInput.addEventListener("change", (e) => {
      const file = e.target.files[0];
      if (!file) return;

      const reader = new FileReader();
      reader.onload = (event) => {
        const rows = parseCSV(event.target.result);
        if (rows.length < 2) return;

        const headers = rows[0].map((h) => h.trim());
        const nameIdx = headers.findIndex((h) => /name/i.test(h));
        if (nameIdx === -1) {
          alert("Could not find a 'Name' column in this CSV.");
          return;
        }

        if (!state.picks) state.picks = {};

        for (let r = 1; r < rows.length; r++) {
          const cols = rows[r];
          const guest = (cols[nameIdx] || "").trim();
          if (!guest) continue;

          if (!state.guests.includes(guest)) state.guests.push(guest);
          state.picks[guest] = state.picks[guest] || {};

          CATEGORIES.forEach((cat) => {
            const catIdx = headers.findIndex(
              (h) => h.toLowerCase() === cat.toLowerCase()
            );
            if (catIdx !== -1 && cols[catIdx]) {
              state.picks[guest][cat] = cols[catIdx].trim();
            }
          });
        }

        CATEGORIES.forEach(autoScoreCategory);
        saveState();
        renderLeaderboard();
        renderCategories();
        alert(`Imported picks for ${state.guests.length} guest(s)!`);
      };
      reader.readAsText(file);
    });
  }

  // --- Export / Restore JSON Backup ---
  const exportBackupBtn = document.getElementById("export-backup-btn");
  const importBackupBtn = document.getElementById("import-backup-btn");
  const importBackupInput = document.getElementById("import-backup-input");

  if (exportBackupBtn) {
    exportBackupBtn.addEventListener("click", () => {
      const payload = {
        exportedAt: new Date().toISOString(),
        version: "2027",
        state
      };

      const blob = new Blob([JSON.stringify(payload, null, 2)], {
        type: "application/json"
      });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      const dateStamp = new Date().toISOString().slice(0, 10);
      a.href = url;
      a.download = `oscars-2027-backup-${dateStamp}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    });
  }

  if (importBackupBtn && importBackupInput) {
    importBackupBtn.addEventListener("click", () => importBackupInput.click());

    importBackupInput.addEventListener("change", (e) => {
      const file = e.target.files[0];
      if (!file) return;

      const reader = new FileReader();
      reader.onload = (event) => {
        try {
          const parsed = JSON.parse(event.target.result);
          const restored = parsed.state || parsed;

          if (!restored || !Array.isArray(restored.guests)) {
            alert("This doesn't look like a valid Oscars backup file.");
            return;
          }

          if (!confirm(`Restore backup with ${restored.guests.length} guest(s)? This will replace the current scoreboard.`)) {
            return;
          }

          state = {
            guests: restored.guests,
            winners: restored.winners || {},
            points: restored.points || {},
            picks: restored.picks || {}
          };

          saveState();
          renderLeaderboard();
          renderCategories();
          alert("Backup restored!");
        } catch {
          alert("Could not read this JSON file. Make sure it's a valid backup.");
        } finally {
          importBackupInput.value = "";
        }
      };
      reader.readAsText(file);
    });
  }
});