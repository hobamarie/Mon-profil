# 💌 25 mots pour mes 25 ans

Une petite plateforme d'anniversaire : mes proches me laissent un message (signé ou anonyme) et une photo-souvenir. **25 messages maximum**, et tout reste scellé jusqu'au **26 décembre à minuit** (27/12 à 00:00).

- `index.html` : la page à partager à mes proches pour écrire.
- `lire.html` : ma page à moi, pour ouvrir les enveloppes une à une (connexion par lien magique envoyé par e-mail).

Tant que Supabase n'est pas configuré, le site tourne en **mode démo** (messages gardés dans le navigateur ; `lire.html?ouvert` simule minuit).

## Mise en route (≈ 15 min, gratuit)

### 1. Créer la base de données (Supabase)
1. Créer un compte sur [supabase.com](https://supabase.com) puis un **nouveau projet**.
2. Ouvrir **SQL Editor**, coller le contenu de [`supabase/setup.sql`](supabase/setup.sql).
3. Dans ce texte, remplacer **les deux** `TON_EMAIL@exemple.com` par mon adresse e-mail, puis cliquer **Run**.
4. Dans **Project Settings › API**, copier l'**URL du projet** et la clé **anon public**.

### 2. Brancher le site
Dans [`js/config.js`](js/config.js), coller l'URL et la clé dans `SUPABASE_URL` et `SUPABASE_ANON_KEY`.
(La clé « anon » est faite pour être publique : la sécurité est assurée par les règles du fichier SQL.)

Vérifier aussi `OUVERTURE` (fuseau horaire) — et la même date dans `setup.sql` si je change.

### 3. Mettre en ligne (GitHub Pages)
1. Sur GitHub : **Settings › Pages** → *Deploy from a branch* → choisir la branche et `/ (root)`.
2. L'adresse sera du type `https://hobamarie.github.io/Mon-profil/`.
3. Dans Supabase, **Authentication › URL Configuration** : mettre cette adresse dans *Site URL* et ajouter `https://hobamarie.github.io/Mon-profil/lire.html` dans *Redirect URLs*.

> GitHub Pages est gratuit si le dépôt est **public**. Les messages, eux, ne sont jamais dans le dépôt : ils sont dans Supabase.

### 4. Partager
Envoyer le lien `…/Mon-profil/` à mes proches. Garder `…/lire.html` pour moi 🤫.

## Ce qui est garanti
- **25 messages max** : le 26ᵉ est refusé par la base de données elle-même.
- **Personne ne peut lire avant minuit**, pas même moi : la base refuse la lecture avant la date.
- **Seule moi** peux lire (connexion avec mon e-mail). Les autres ne voient que le nombre de messages.
- Les photos sont réduites automatiquement et stockées dans un espace privé.
- Après minuit, la boîte aux lettres se ferme.
