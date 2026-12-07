import {
  isDemo, estOuvert, utilisateur, envoyerLienConnexion, deconnexion, lireMessages, nombreMessages,
} from "./backend.js";
import { initCommun, lancerRebours, confettis } from "./commun.js";

const $ = (id) => document.getElementById(id);
const VUES = ["vue-connexion", "vue-attente", "vue-lettres"];
const montrer = (v) => VUES.forEach((id) => ($(id).hidden = id !== v));
const LUS_KEY = "anniv-lus";
const lus = new Set(JSON.parse(localStorage.getItem(LUS_KEY) || "[]"));
let messages = [];
let courant = -1;

initCommun();
lancerRebours($("rebours"), () => demarrer());
if (estOuvert()) $("rebours").hidden = true;

async function demarrer() {
  const user = await utilisateur();
  if (!user) return montrer("vue-connexion");
  $("zone-deco").hidden = isDemo;

  if (!estOuvert()) {
    montrer("vue-attente");
    try {
      const n = await nombreMessages();
      $("attente-texte").innerHTML =
        `<strong>${n}</strong> enveloppe${n > 1 ? "s t'attendent" : " t'attend"}, bien scellée${n > 1 ? "s" : ""}. ` +
        `Reviens le 26 décembre à minuit 🕛`;
    } catch { /* pas grave */ }
    return;
  }

  $("rebours").hidden = true;
  try {
    messages = await lireMessages();
  } catch (e) {
    console.error(e);
    montrer("vue-attente");
    $("attente-texte").textContent = "Impossible d'ouvrir la boîte aux lettres. Vérifie que tu es connectée avec la bonne adresse.";
    return;
  }
  montrer("vue-lettres");
  if (!lus.size) confettis(160);
  dessiner();
}

function dessiner() {
  const n = messages.length;
  $("lettres-intro").textContent = n
    ? `${n} personne${n > 1 ? "s ont" : " a"} pensé à toi. Ouvre-les une à une, comme des cadeaux 🎁`
    : "Aucune enveloppe pour l'instant.";
  $("enveloppes").innerHTML = messages.map((m, i) =>
    `<button class="enveloppe${lus.has(m.id) ? " ouverte" : ""}" data-i="${i}" data-n="${i + 1}" aria-label="Enveloppe ${i + 1}"></button>`
  ).join("");
}

$("enveloppes").addEventListener("click", (e) => {
  const b = e.target.closest(".enveloppe");
  if (b) ouvrir(+b.dataset.i);
});

function ouvrir(i) {
  const m = messages[i];
  courant = i;
  $("l-num").textContent = `Enveloppe ${i + 1} / ${messages.length}`;
  $("l-texte").textContent = m.message;
  $("l-figure").hidden = !m.photoUrl;
  if (m.photoUrl) {
    $("l-img").src = m.photoUrl;
    $("l-legende").textContent = m.legende || "";
    $("l-legende").hidden = !m.legende;
  }
  $("l-signe").textContent = m.auteur ? `— ${m.auteur}` : "— Quelqu'un qui t'aime 🎭";
  $("l-suivant").hidden = i >= messages.length - 1;
  $("modal").classList.add("visible");
  $("modal").querySelector(".lettre").scrollTop = 0;
  if (!lus.has(m.id)) {
    lus.add(m.id);
    localStorage.setItem(LUS_KEY, JSON.stringify([...lus]));
    confettis(40);
  }
}
function fermer() { $("modal").classList.remove("visible"); dessiner(); }

$("l-fermer").addEventListener("click", fermer);
$("l-suivant").addEventListener("click", () => ouvrir(courant + 1));
$("modal").addEventListener("click", (e) => { if (e.target.id === "modal") fermer(); });
document.addEventListener("keydown", (e) => {
  if (!$("modal").classList.contains("visible")) return;
  if (e.key === "Escape") fermer();
  if (e.key === "ArrowRight" && courant < messages.length - 1) ouvrir(courant + 1);
  if (e.key === "ArrowLeft" && courant > 0) ouvrir(courant - 1);
});

$("form-connexion").addEventListener("submit", async (e) => {
  e.preventDefault();
  const btn = $("btn-connexion");
  btn.disabled = true;
  $("erreur-connexion").classList.remove("visible");
  try {
    await envoyerLienConnexion($("email").value.trim());
    $("form-connexion").hidden = true;
    $("lien-envoye").hidden = false;
  } catch (err) {
    console.error(err);
    $("erreur-connexion").textContent = "Le lien n'a pas pu être envoyé. Réessaie dans une minute.";
    $("erreur-connexion").classList.add("visible");
  } finally {
    btn.disabled = false;
  }
});

$("deconnexion").addEventListener("click", async (e) => {
  e.preventDefault();
  await deconnexion();
  location.reload();
});

demarrer();
