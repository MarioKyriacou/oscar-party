(function renderBallotCategories() {
  const container = document.getElementById("ballot-categories");
  if (!container || !window.OSCAR_NOMINEES) return;

  const entries = Object.entries(window.OSCAR_NOMINEES);

  container.innerHTML = entries
    .map(([category, nominees], index) => {
      const safeCat = category.replace(/"/g, "&quot;");
      const optionsHtml = nominees
        .map((nominee) => {
          const safeVal = nominee.replace(/"/g, "&quot;");
          return `<li role="option" data-value="${safeVal}">${nominee}</li>`;
        })
        .join("");

      return `
        <div class="form-group">
          <span class="field-label">${index + 1}. ${category}</span>
          <div class="custom-select" data-name="${safeCat}">
            <input type="hidden" name="${safeCat}" value="" />
            <button type="button" class="select-trigger" aria-haspopup="listbox" aria-expanded="false">
              <span class="select-value">Select a nominee...</span>
              <span class="select-arrow" aria-hidden="true"></span>
            </button>
            <ul class="select-options" role="listbox">
              ${optionsHtml}
            </ul>
          </div>
        </div>
      `;
    })
    .join("");
})();

// --- Custom Editorial Dropdowns ---
document.querySelectorAll(".custom-select").forEach((select) => {
  const trigger = select.querySelector(".select-trigger");
  const valueDisplay = select.querySelector(".select-value");
  const hiddenInput = select.querySelector('input[type="hidden"]');
  const options = select.querySelectorAll(".select-options li");

  trigger.addEventListener("click", (e) => {
    e.stopPropagation();
    const isOpen = select.classList.contains("open");

    document.querySelectorAll(".custom-select.open").forEach((other) => {
      other.classList.remove("open");
      other.querySelector(".select-trigger").setAttribute("aria-expanded", "false");
    });

    if (!isOpen) {
      select.classList.add("open");
      trigger.setAttribute("aria-expanded", "true");
    }
  });

  options.forEach((option) => {
    option.addEventListener("click", () => {
      options.forEach((opt) => opt.classList.remove("selected"));
      option.classList.add("selected");

      valueDisplay.textContent = option.textContent;
      hiddenInput.value = option.dataset.value;

      // Clear invalid highlight once a selection is made
      select.classList.remove("invalid");

      select.classList.remove("open");
      trigger.setAttribute("aria-expanded", "false");
    });
  });
});

document.addEventListener("click", () => {
  document.querySelectorAll(".custom-select.open").forEach((select) => {
    select.classList.remove("open");
    select.querySelector(".select-trigger").setAttribute("aria-expanded", "false");
  });
});

// --- EmailJS Setup (Same Public Key & Service ID, NEW Template ID) ---
const EMAILJS_PUBLIC_KEY = "gcPctskMiV6BxmPer";
const EMAILJS_SERVICE_ID = "service_u9kgswi";
const EMAILJS_BALLOT_TEMPLATE_ID = "template_jlizq5l";

emailjs.init({ publicKey: EMAILJS_PUBLIC_KEY });

// --- Ballot Validation, Formspree & EmailJS Receipt ---
const ballotForm = document.getElementById("ballot-form");
const errorBox = document.getElementById("form-error");

if (ballotForm && errorBox) {
  ballotForm.addEventListener("submit", async (e) => {
    e.preventDefault();

    const errors = [];
    let firstInvalidElement = null;
    const nameInput = document.getElementById("ballot-name");
    const emailInput = document.getElementById("ballot-email");
    const submitBtn = ballotForm.querySelector('button[type="submit"]');

    // Reset previous error states
    errorBox.classList.remove("visible");
    errorBox.textContent = "";
    nameInput.classList.remove("invalid");
    emailInput.classList.remove("invalid");
    ballotForm.querySelectorAll(".custom-select.invalid").forEach((el) => {
      el.classList.remove("invalid");
    });

    // Check Name
    if (!nameInput.value.trim()) {
      errors.push("Please enter your full name.");
      nameInput.classList.add("invalid");
      if (!firstInvalidElement) firstInvalidElement = nameInput;
    }

    // Check Email
    const emailValue = emailInput.value.trim();
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailValue || !emailPattern.test(emailValue)) {
      errors.push("Please enter a valid email address.");
      emailInput.classList.add("invalid");
      if (!firstInvalidElement) firstInvalidElement = emailInput;
    }

    // Check every single custom dropdown category
    let missingCategories = 0;
    ballotForm.querySelectorAll(".custom-select").forEach((select) => {
      const hiddenInput = select.querySelector('input[type="hidden"]');
      if (!hiddenInput || !hiddenInput.value.trim()) {
        select.classList.add("invalid");
        missingCategories++;
        if (!firstInvalidElement) firstInvalidElement = select;
      }
    });

    if (missingCategories > 0) {
      const label = missingCategories === 1 ? "category" : "categories";
      errors.push(`Please make a pick for all remaining ${missingCategories} ${label}.`);
    }

    if (errors.length > 0) {
      errorBox.textContent = errors.join(" ");
      errorBox.classList.add("visible");
      if (firstInvalidElement) {
        firstInvalidElement.scrollIntoView({ behavior: "smooth", block: "center" });
      }
      return;
    }

    const originalBtnText = submitBtn.textContent;
    submitBtn.textContent = "Locking In...";
    submitBtn.disabled = true;

    try {
      const response = await fetch(ballotForm.action, {
        method: "POST",
        body: new FormData(ballotForm),
        headers: {
          Accept: "application/json",
        },
      });

      if (response.ok) {
        try {
          await emailjs.sendForm(EMAILJS_SERVICE_ID, EMAILJS_BALLOT_TEMPLATE_ID, ballotForm);
        } catch (emailErr) {
          console.warn("Ballot receipt email failed to send:", emailErr);
        }

        window.location.href = "ballot-thanks.html";
      } else {
        const data = await response.json();
        errorBox.textContent =
          data?.errors?.map((err) => err.message).join(" ") ||
          "Something went wrong submitting your ballot. Please try again.";
        errorBox.classList.add("visible");
        submitBtn.textContent = originalBtnText;
        submitBtn.disabled = false;
      }
    } catch (err) {
      errorBox.textContent = "Network error—please check your connection and try again.";
      errorBox.classList.add("visible");
      submitBtn.textContent = originalBtnText;
      submitBtn.disabled = false;
    }
  });
}