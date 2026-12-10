# Prompts prêts à coller dans Claude Code (le jour J)

Stack : **Supabase** (backend) + **Vite + React** (frontend, codé par Claude Code) + **Vercel** (hébergement relié au dépôt GitHub).
Chaque étape = un commit séparé + un push. Chaque push met à jour Supabase (migrations) ET le site (Vercel).

> **Rappel à ajouter à la fin de CHAQUE prompt de page** :
> `Respecte la section Design de CLAUDE.md (CSS simple, fond clair, une seule couleur d'accent, pas de Tailwind ni de librairie de composants, pas de dégradé, pas d'emoji, pas de hero marketing). Vérifie que npm run build passe avant de committer.`

| Minutes | Étape | Test |
|---|---|---|
| 0–5 | Dépôt + intégration GitHub Supabase + MCP | — |
| 5–13 | Backend : migrations poussées une par une | Tables + buckets visibles |
| 13–20 | Squelette React + Vercel | Le site vide s'affiche sur l'URL Vercel |
| 20–32 | Galerie | 2 min, en local puis sur Vercel |
| 32–43 | Détail + likes + favoris + WhatsApp | 2 min |
| 43–50 | Connexion / Inscription | 2 min, sur Vercel |
| 50–62 | Publier une œuvre | 3 min : 5–6 œuvres depuis `images-test` |
| 62–68 | Profil artiste + Mes favoris (optionnel) | 1 min |
| 68–76 | **Test complet** + corrections | client, artiste, déconnectée, mobile |
| 76–80 | README final + dernier push | lien Vercel ouvert |

---

### 0. Dépôt Git lié à Supabase (minutes 0–5)
1. Sur GitHub : crée un dépôt vide `galerie-art` (sans README).
2. Dans Claude Code :
```
Initialise un dépôt git ici, lance "npx supabase init" pour créer le dossier supabase/
(config.toml + migrations/), ajoute un .gitignore (node_modules, dist, .env, .env.local,
.DS_Store, supabase/.temp), un README.md minimal (nom du projet, stack Supabase + React,
équipe), docs/JOURNAL.md et docs/captures/. Fais le commit "chore: initialisation du projet"
et pousse sur la branche main du dépôt GitHub galerie-art.
```
3. Dashboard Supabase : *Project Settings → Integrations → GitHub Integration* → *Authorize GitHub* →
   dépôt `galerie-art` → **Working directory : `.`** → active **Deploy to production** (`main`) → *Enable integration*.

### 1. Vérification du MCP
```
Vérifie que le MCP supabase répond et liste les tables de mon projet. Ne modifie rien.
```

### 2. Backend : une migration = un commit = un push (minutes 5–13)
Pour chaque fichier de référence, dans l'ordre 01, 02, 02b, 03, 04 :
```
Crée la migration supabase/migrations/<horodatage>_profils_auth.sql à partir de
<chemin vers steps/01_profils_auth.sql>. NE L'APPLIQUE PAS via le MCP. Committe
"feat(db): profils et inscription" et pousse sur main. Attends ~1 min, puis vérifie
via le MCP que les tables existent. Sinon, dis-moi l'erreur de déploiement.
```
Commits : 01 `feat(db): profils et inscription` · 02 `feat(db): catégories et œuvres + RLS` ·
02b `feat(db): catégories de départ` · 03 `feat(db): likes, favoris et vue artworks_feed` ·
04 `feat(db): buckets de stockage des images`.
Dashboard : *Authentication → Providers → Email* → désactive « Confirm email ».

### 3. Squelette React + Vercel (minutes 13–20)
```
Crée à la racine une appli Vite + React en JavaScript (npm create vite@latest . -- --template react,
sans écraser supabase/ ni les docs). Installe @supabase/supabase-js, react-router-dom et lucide-react.
Crée src/lib/supabase.js (client lu depuis VITE_SUPABASE_URL et VITE_SUPABASE_ANON_KEY), un fichier
.env.local avec ces deux valeurs pour mon projet (récupère l'URL et la clé publishable via le MCP),
un .env.example sans valeurs, src/styles.css avec les variables de couleurs et polices de la section
Design (Lora + Source Sans 3 via Google Fonts), un Header (Galerie, Publier, Mes favoris, Connexion),
un Footer d'une ligne, et le routeur avec des pages vides : /, /oeuvre/:id, /connexion,
/inscription, /publier, /artiste/:id, /favoris. Ajoute vercel.json pour rediriger toutes les routes
vers /index.html. Vérifie npm run build, puis committe "feat(ui): squelette React + routes" et pousse.
```
Puis sur **vercel.com** : *Add New → Project* → importe `galerie-art` → framework **Vite** →
*Environment Variables* : `VITE_SUPABASE_URL` et `VITE_SUPABASE_ANON_KEY` (mêmes valeurs que .env.local) → *Deploy*.
Copie l'URL Vercel, ajoute-la dans Supabase *Authentication → URL Configuration* (*Site URL* + *Redirect URLs*).

### 4. Galerie (minutes 20–32)
```
Construis la page / "Galerie" : titre "Galerie" + une phrase d'intro d'une ligne, barre de recherche
(titre), chips de catégories (table categories), select de tri (récents, prix croissant, prix
décroissant, populaires), grille responsive 3/2/1 colonnes de cartes lues depuis la vue
artworks_feed : image, titre, label sous l'image, artiste, prix en MRU (format "12 000 MRU"),
nombre de likes. Clic → /oeuvre/:id. États chargement et "Aucune œuvre…".
```
Commit `feat(ui): page galerie` + capture dans docs/captures + push → vérifie sur l'URL Vercel.

### 5. Détail, likes, favoris et contact (minutes 32–43)
```
Construis /oeuvre/:id depuis artworks_feed : grande image, titre, label, description, prix,
dimensions, artiste (lien vers /artiste/:id). Bouton cœur : insert/delete dans likes ;
étoile : insert/delete dans favorites ; bouton "Contacter sur WhatsApp" vers
https://wa.me/{artist_whatsapp}?text=Bonjour, je suis intéressé(e) par "{title}".
Non connecté → redirection vers /connexion.
```
Commit `feat(ui): page détail avec likes, favoris et contact` + push.

### 6. Authentification (minutes 43–50)
```
Crée un contexte d'auth (session Supabase + profil depuis profiles). Pages /connexion et
/inscription : nom complet, email, mot de passe, choix "Je suis artiste / Je suis client"
envoyés dans options.data (full_name, role). Après connexion → /. Le Header affiche
"Déconnexion" et cache "Publier" si le profil n'est pas artiste.
```
Commit `feat(ui): connexion et inscription` + push. Crée un compte artiste et un compte client **sur l'URL Vercel**.

### 7. Publier une œuvre (minutes 50–62)
```
Construis /publier (réservée aux profils role = 'artist') : image, titre, label (60 caractères
max avec compteur), description, catégorie, prix MRU, dimensions. Au submit : upload dans le
bucket artworks au chemin {user.id}/{Date.now()}-{nom}, getPublicUrl, insert dans artworks
(image_url + image_path + champs), puis redirection vers /oeuvre/:id. Aperçu de l'image avant envoi.
```
Commit `feat(ui): publication d'œuvre avec label et description` + push. Publie 5–6 œuvres depuis `images-test`.

### 8. Profil artiste et favoris (minutes 62–68, optionnel)
Commit `feat(ui): profil artiste et mes favoris`.

### 9. Test complet (minutes 68–76), sur l'URL Vercel
1. Client : galerie → filtre → détail → like → favori → Mes favoris → WhatsApp.
2. Artiste : publier → l'œuvre apparaît avec son label.
3. Déconnectée : liker → redirection vers Connexion.
4. Téléphone : ouvrir le lien.
Chaque correction = un commit `fix: ...`.

### 10. Final (minutes 76–80)
```
Mets à jour README.md (lien Vercel, fonctionnalités, stack, captures, comment lancer en local),
committe "docs: présentation finale" et pousse.
```

---
**Si tu es en retard** : saute le profil artiste, jamais les commits ni le test complet.
**Si Vercel bloque** : montre l'appli en local (`npm run dev`) et signale-le aux organisateurs.
