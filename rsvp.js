document.querySelectorAll(".custom-select").forEach((select) => {
  const trigger = select.querySelector(".select-trigger");
  const valueDisplay = select.querySelector(".select-value");
  const hiddenInput = select.querySelector('input[type="hidden"]');
  const options = select.querySelectorAll(".select-options li");

  trigger.addEventListener("click", (e) => {
    e.stopPropagation();
    const isOpen = select.classList.contains("open");

    // Close any other open dropdowns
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

      select.classList.remove("open");
      trigger.setAttribute("aria-expanded", "false");
    });
  });
});

// Close dropdowns when clicking anywhere outside
document.addEventListener("click", () => {
  document.querySelectorAll(".custom-select.open").forEach((select) => {
    select.classList.remove("open");
    select.querySelector(".select-trigger").setAttribute("aria-expanded", "false");
  });
});

// --- Form Validation & Custom Redirect ---
// --- EmailJS Setup  ---
const EMAILJS_PUBLIC_KEY = "gcPctskMiV6BxmPer";
const EMAILJS_SERVICE_ID = "service_u9kgswi";
const EMAILJS_TEMPLATE_ID = "template_nne0q9o";

emailjs.init({ publicKey: EMAILJS_PUBLIC_KEY });

// --- Form Validation, Formspree & EmailJS Guest Receipt ---
const rsvpForm = document.getElementById("rsvp-form");
const errorBox = document.getElementById("form-error");

if (rsvpForm && errorBox) {
  rsvpForm.addEventListener("submit", async (e) => {
    e.preventDefault();

    const errors = [];
    const nameInput = document.getElementById("guest-name");
    const emailInput = document.getElementById("guest-email");
    const attendanceChecked = rsvpForm.querySelector('input[name="attendance"]:checked');
    const submitBtn = rsvpForm.querySelector('button[type="submit"]');

    // Clear previous states
    errorBox.classList.remove("visible");
    errorBox.textContent = "";
    nameInput.classList.remove("invalid");
    emailInput.classList.remove("invalid");

    if (!nameInput.value.trim()) {
      errors.push("Please enter your full name.");
      nameInput.classList.add("invalid");
    }

    const emailValue = emailInput.value.trim();
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailValue || !emailPattern.test(emailValue)) {
      errors.push("Please enter a valid email address.");
      emailInput.classList.add("invalid");
    }

    if (!attendanceChecked) {
      errors.push("Please select whether you will be attending.");
    }

    if (errors.length > 0) {
      errorBox.textContent = errors.join(" ");
      errorBox.classList.add("visible");
      return;
    }

    // Send to Formspree first, then EmailJS
    const originalBtnText = submitBtn.textContent;
    submitBtn.textContent = "Sending...";
    submitBtn.disabled = true;

    try {
      const response = await fetch(rsvpForm.action, {
        method: "POST",
        body: new FormData(rsvpForm),
        headers: {
          Accept: "application/json",
        },
      });

      if (response.ok) {
        // Send the confirmation email receipt to the guest
        try {
          await emailjs.sendForm(EMAILJS_SERVICE_ID, EMAILJS_TEMPLATE_ID, rsvpForm);
        } catch (emailErr) {
          console.warn("Guest receipt email failed to send:", emailErr);
        }

        // Always redirect to thank-you page once Formspree succeeds
        window.location.href = "thanks.html";
      } else {
        const data = await response.json();
        errorBox.textContent =
          data?.errors?.map((err) => err.message).join(" ") ||
          "Something went wrong submitting your RSVP. Please try again.";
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