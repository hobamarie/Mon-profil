// ─────────────────────────────────────────────────────────────
//  Réglages de la plateforme d'anniversaire
//  Remplis SUPABASE_URL et SUPABASE_ANON_KEY (voir README.md).
//  Tant qu'ils sont vides, le site tourne en « mode démo »
//  (les messages restent seulement dans ton navigateur).
// ─────────────────────────────────────────────────────────────
export const CONFIG = {
  PRENOM: "Marie",
  AGE: 25,

  // Nombre maximum de messages acceptés
  MAX_MESSAGES: 25,

  // Nombre minimum de caractères par message (⚠️ identique dans supabase/setup.sql)
  MIN_CARACTERES: 100,

  // Moment où les messages s'ouvrent : le 26 décembre à 00:00,
  // jour de l'anniversaire (nuit du 25 au 26).
  // « Z » = heure GMT (Abidjan, Accra, Dakar…). Pour Paris en hiver : "2026-12-26T00:00:00+01:00"
  // ⚠️ Doit être identique à la date dans supabase/setup.sql
  OUVERTURE: "2026-12-26T00:00:00Z",

  SUPABASE_URL: "https://vdhbcrsjbdesdercausz.supabase.co",
  SUPABASE_ANON_KEY: "sb_publishable_67nsf4ZWn3iZqZraBUKqNw_wFeWjiVr",
};
