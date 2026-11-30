"use strict";
(() => {
  const notice = document.querySelector(".toast");
  let timer;
  function show(message) {
    clearTimeout(timer);
    notice.textContent = message;
    notice.classList.add("visible");
    timer = setTimeout(() => {
      notice.classList.remove("visible");
      notice.textContent = "";
    }, 2500);
  }
  for (const button of document.querySelectorAll("[data-copy]")) {
    const code = button.closest("[data-copy-block]").querySelector("pre code");
    if (!code) continue;
    button.hidden = false;
    button.addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText(code.textContent);
        show(document.body.dataset.copied);
      } catch {
        const selection = window.getSelection();
        if (selection) {
          const range = document.createRange();
          range.selectNodeContents(code);
          selection.removeAllRanges();
          selection.addRange(range);
        }
        show(document.body.dataset.copyFailed);
      }
    });
  }
})();
