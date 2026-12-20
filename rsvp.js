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