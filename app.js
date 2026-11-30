"use strict";
(() => {
  for (const lab of document.querySelectorAll("[data-lab]")) {
    const tabs = lab.querySelector("[data-lab-tabs]");
    const choices = [...tabs.querySelectorAll("[data-select]")];
    const panels = [...lab.querySelectorAll("[data-outcome]")];
    const show = (value) => {
      for (const choice of choices) {
        choice.setAttribute("aria-pressed", String(choice.dataset.select === value));
      }
      for (const panel of panels) {
        panel.hidden = panel.dataset.outcome !== value;
      }
    };
    choices.forEach((choice) => choice.addEventListener("click", () => show(choice.dataset.select)));
    show("0");
    tabs.hidden = false;
  }

  const toast = document.querySelector(".toast");
  let timeout;
  const report = (message) => {
    toast.textContent = message;
    toast.classList.add("visible");
    clearTimeout(timeout);
    timeout = setTimeout(() => {
      toast.classList.remove("visible");
      toast.textContent = "";
    }, 2600);
  };

  for (const button of document.querySelectorAll("[data-copy]")) {
    const code = button.closest(".command").querySelector("code");
    button.hidden = false;
    button.addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText(code.textContent);
        report(document.body.dataset.copied);
      } catch {
        const selection = window.getSelection();
        if (selection) {
          const range = document.createRange();
          range.selectNodeContents(code);
          selection.removeAllRanges();
          selection.addRange(range);
        }
        report(document.body.dataset.copyFailed);
      }
    });
  }
})();
