"use strict";

const galleryControls = document.querySelector(".gallery-controls");
const viewer = document.querySelector(".art-viewer");
const enlarged = viewer.querySelector("img");
const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");

function setMotion(toggle, play) {
  const img = toggle.closest("figure").querySelector("img");
  if (!img.dataset.still) img.dataset.still = img.src;
  img.src = play ? toggle.dataset.motion : img.dataset.still;
  toggle.setAttribute("aria-pressed", String(play));
  toggle.textContent = play ? "Stop animation" : "Play animation";
}

function stopMotion() {
  document.querySelectorAll('.motion-toggle[aria-pressed="true"]').forEach(button => setMotion(button, false));
}

document.querySelectorAll(".motion-toggle").forEach(button => {
  button.hidden = false;
  button.addEventListener("click", () => setMotion(button, button.getAttribute("aria-pressed") !== "true"));
});
reducedMotion.addEventListener("change", stopMotion);

if (galleryControls) {
  const buttons = Array.from(galleryControls.querySelectorAll("button"));
  const select = active => {
    stopMotion();
    buttons.forEach(button => {
      const selected = button === active;
      button.setAttribute("aria-pressed",String(selected));
      document.getElementById(button.getAttribute("aria-controls")).hidden = !selected;
    });
  };
  buttons.forEach((button,i) => {
    button.addEventListener("click", () => select(button));
    button.addEventListener("keydown", event => {
      const next = {ArrowRight:i+1, ArrowLeft:i-1, Home:0, End:buttons.length-1}[event.key];
      if (next === undefined) return;
      event.preventDefault();
      const target = buttons[(next + buttons.length) % buttons.length];
      select(target);
      target.focus();
    });
  });
  galleryControls.hidden = false;
  select(buttons[0]);
}

if (typeof viewer.showModal === "function") {
  document.querySelectorAll(".art-image").forEach(link => {
    link.setAttribute("aria-haspopup","dialog");
    link.addEventListener("click", event => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      stopMotion();
      enlarged.src = link.href;
      enlarged.alt = link.querySelector("img").alt;
      viewer.showModal();
    });
  });
  viewer.addEventListener("click", event => {
    if (event.target === viewer) viewer.close();
  });
}
