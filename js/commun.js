import { CONFIG } from "./config.js";
import { OUVERTURE, isDemo } from "./backend.js";

export function initCommun() {
  document.querySelectorAll("#prenom").forEach((e) => (e.textContent = CONFIG.PRENOM));
  document.querySelectorAll("#age").forEach((e) => (e.textContent = CONFIG.AGE));
  const b = document.getElementById("bandeau-demo");
  if (b) b.hidden = !isDemo;
}

/** Compte à rebours ; appelle `fini` une seule fois quand on atteint l'ouverture. */
export function lancerRebours(el, fini) {
  let termine = false;
  const tick = () => {
    const ms = Math.max(0, OUVERTURE.getTime() - Date.now());
    const s = Math.floor(ms / 1000);
    const parts = [
      [Math.floor(s / 86400), "jours"],
      [Math.floor((s % 86400) / 3600), "heures"],
      [Math.floor((s % 3600) / 60), "min"],
      [s % 60, "sec"],
    ];
    el.innerHTML = parts.map(([v, l]) => `<div><b>${String(v).padStart(2, "0")}</b><span>${l}</span></div>`).join("");
    if (ms === 0 && !termine) { termine = true; fini?.(); }
  };
  tick();
  return setInterval(tick, 1000);
}

export function confettis(n = 120) {
  const couleurs = ["#7a1428", "#c9a45c", "#e8a5b4", "#ecd9a8", "#ffffff"];
  for (let i = 0; i < n; i++) {
    const c = document.createElement("div");
    c.className = "confetti";
    c.style.left = Math.random() * 100 + "vw";
    c.style.background = couleurs[i % couleurs.length];
    c.style.animationDuration = 2.5 + Math.random() * 2.5 + "s";
    c.style.animationDelay = Math.random() * 0.8 + "s";
    c.style.borderRadius = Math.random() > 0.5 ? "50%" : "2px";
    document.body.appendChild(c);
    setTimeout(() => c.remove(), 6000);
  }
}
