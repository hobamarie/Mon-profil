import { CONFIG } from "./config.js";

export const isDemo = !CONFIG.SUPABASE_URL || !CONFIG.SUPABASE_ANON_KEY;
export const OUVERTURE = new Date(CONFIG.OUVERTURE);
export const estOuvert = () =>
  Date.now() >= OUVERTURE.getTime() ||
  (isDemo && new URLSearchParams(location.search).has("ouvert"));

let sb = null;
if (!isDemo) {
  const { createClient } = await import("https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm");
  sb = createClient(CONFIG.SUPABASE_URL, CONFIG.SUPABASE_ANON_KEY);
}

// ── Mode démo : tout est stocké dans le navigateur ──
const DEMO_KEY = "anniv-demo-messages";
const demoLire = () => JSON.parse(localStorage.getItem(DEMO_KEY) || "[]");
const blobToDataUrl = (b) =>
  new Promise((ok) => { const r = new FileReader(); r.onload = () => ok(r.result); r.readAsDataURL(b); });

/** Réduit la photo avant envoi (max 1600 px, JPEG). */
export async function compresserPhoto(file, max = 1600) {
  const url = URL.createObjectURL(file);
  try {
    const img = await new Promise((ok, ko) => {
      const i = new Image(); i.onload = () => ok(i); i.onerror = ko; i.src = url;
    });
    const k = Math.min(1, max / Math.max(img.naturalWidth, img.naturalHeight));
    const c = document.createElement("canvas");
    c.width = Math.round(img.naturalWidth * k);
    c.height = Math.round(img.naturalHeight * k);
    c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
    return await new Promise((ok) => c.toBlob(ok, "image/jpeg", 0.85));
  } finally {
    URL.revokeObjectURL(url);
  }
}

export async function nombreMessages() {
  if (isDemo) return demoLire().length;
  const { data, error } = await sb.rpc("nombre_messages");
  if (error) throw error;
  return data;
}

export async function envoyerMessage({ auteur, message, legende, photo }) {
  if (isDemo) {
    const liste = demoLire();
    if (liste.length >= CONFIG.MAX_MESSAGES) throw new Error("COMPLET");
    const p = photo ? await blobToDataUrl(await compresserPhoto(photo, 700)) : null;
    liste.push({ id: crypto.randomUUID(), created_at: new Date().toISOString(), auteur, message, legende, photoUrl: p });
    localStorage.setItem(DEMO_KEY, JSON.stringify(liste));
    return;
  }
  let photo_path = null;
  if (photo) {
    const blob = await compresserPhoto(photo);
    photo_path = `${crypto.randomUUID()}.jpg`;
    const { error } = await sb.storage.from("souvenirs").upload(photo_path, blob, { contentType: "image/jpeg" });
    if (error) throw error;
  }
  const { error } = await sb.from("messages").insert({ auteur, message, legende, photo_path });
  if (error) {
    if (/COMPLET/.test(error.message)) throw new Error("COMPLET");
    if (/FERME/.test(error.message)) throw new Error("FERME");
    throw error;
  }
}

// ── Côté lecture (réservé à la reine du jour) ──
export async function utilisateur() {
  if (isDemo) return { email: "demo" };
  const { data } = await sb.auth.getSession();
  return data.session?.user ?? null;
}

export async function envoyerLienConnexion(email) {
  const { error } = await sb.auth.signInWithOtp({
    email,
    options: { emailRedirectTo: location.origin + location.pathname, shouldCreateUser: true },
  });
  if (error) throw error;
}

export async function deconnexion() {
  if (!isDemo) await sb.auth.signOut();
}

export async function lireMessages() {
  if (isDemo) return demoLire();
  const { data, error } = await sb.from("messages").select("*").order("created_at");
  if (error) throw error;
  for (const m of data) {
    if (m.photo_path) {
      const { data: s } = await sb.storage.from("souvenirs").createSignedUrl(m.photo_path, 60 * 60 * 6);
      m.photoUrl = s?.signedUrl ?? null;
    }
  }
  return data;
}

export function viderDemo() { localStorage.removeItem(DEMO_KEY); }
