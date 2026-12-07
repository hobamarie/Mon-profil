import { CONFIG } from "./config.js";
import { envoyerMessage, nombreMessages, estOuvert } from "./backend.js";
import { initCommun, lancerRebours, confettis } from "./commun.js";

const $ = (id) => document.getElementById(id);
const MAX = CONFIG.MAX_MESSAGES;
let photo = null;

initCommun();
lancerRebours($("rebours"), () => afficher("ferme"));

function afficher(etat) {
  $("zone-form").hidden = etat !== "form";
  $("etat-merci").hidden = etat !== "merci";
  $("etat-complet").hidden = etat !== "complet";
  $("etat-ferme").hidden = etat !== "ferme";
}

function jauge(n) {
  $("bougies").innerHTML = Array.from({ length: MAX }, (_, i) =>
    `<span class="bougie${i < n ? " pleine" : ""}"></span>`).join("");
  const reste = Math.max(0, MAX - n);
  $("jauge-texte").innerHTML = n === 0
    ? `Sois la première bougie : <strong>${MAX} enveloppes</strong> t'attendent.`
    : `<strong>${n}</strong> message${n > 1 ? "s" : ""} déjà glissé${n > 1 ? "s" : ""} · ` +
      (reste ? `plus que <strong>${reste}</strong> place${reste > 1 ? "s" : ""}` : "c'est complet");
}

async function rafraichir() {
  try {
    const n = await nombreMessages();
    jauge(n);
    if (estOuvert()) afficher("ferme");
    else if (n >= MAX && $("etat-merci").hidden) afficher("complet");
    return n;
  } catch (e) {
    console.error(e);
    $("jauge-texte").textContent = "Impossible de joindre la boîte aux lettres pour l'instant.";
  }
}
await rafraichir();

// Compteur de caractères
const MIN = CONFIG.MIN_CARACTERES;
function majCompteur() {
  const n = $("message").value.trim().length;
  $("nb-car").textContent = n;
  $("reste-car").textContent = n >= MIN ? "✓ parfait" : `encore ${MIN - n} minimum`;
  $("compteur").classList.toggle("ok", n >= MIN);
}
$("message").addEventListener("input", majCompteur);
majCompteur();

// Photo
function choisirPhoto(f) {
  if (!f) return;
  if (!f.type.startsWith("image/")) return montrerErreur("Ce fichier n'est pas une image.");
  if (f.size > 25 * 1024 * 1024) return montrerErreur("Cette photo est trop lourde (25 Mo max).");
  photo = f;
  $("apercu-img").src = URL.createObjectURL(f);
  $("apercu").classList.add("visible");
  $("depot").hidden = true;
  $("bloc-legende").hidden = false;
  montrerErreur("");
}
$("photo").addEventListener("change", (e) => choisirPhoto(e.target.files[0]));
$("retirer").addEventListener("click", () => {
  photo = null; $("photo").value = "";
  $("apercu").classList.remove("visible");
  $("depot").hidden = false;
  $("bloc-legende").hidden = true;
});
const depot = $("depot");
["dragenter", "dragover"].forEach((t) => depot.addEventListener(t, (e) => { e.preventDefault(); depot.classList.add("survol"); }));
["dragleave", "drop"].forEach((t) => depot.addEventListener(t, (e) => { e.preventDefault(); depot.classList.remove("survol"); }));
depot.addEventListener("drop", (e) => choisirPhoto(e.dataTransfer.files[0]));

function montrerErreur(t) {
  $("erreur").textContent = t;
  $("erreur").classList.toggle("visible", !!t);
}

// Envoi
$("form").addEventListener("submit", async (e) => {
  e.preventDefault();
  const message = $("message").value.trim();
  const auteur = $("auteur").value.trim();

  if (message.length < MIN)
    return montrerErreur(`Ton message fait ${message.length} caractères : écris-lui au moins ${MIN} caractères, elle le mérite 💕`);
  if (!auteur) return montrerErreur("Signe ton message avec ton prénom ✍️");
  if (estOuvert()) return afficher("ferme");

  const btn = $("envoyer");
  btn.disabled = true;
  btn.textContent = photo ? "Envoi de la photo…" : "Scellage de l'enveloppe…";
  montrerErreur("");
  try {
    await envoyerMessage({ auteur, message, legende: photo ? $("legende").value.trim() || null : null, photo });
    afficher("merci");
    confettis();
    await rafraichir();
  } catch (err) {
    console.error(err);
    if (err.message === "COMPLET") { afficher("complet"); await rafraichir(); }
    else if (err.message === "FERME") afficher("ferme");
    else montrerErreur("Oups, l'envoi n'a pas marché. Vérifie ta connexion et réessaie.");
  } finally {
    btn.disabled = false;
    btn.textContent = "Glisser mon message 💌";
  }
});
