# Projet : Galerie d'art mauritanienne (hackathon Supabase, 1h20)

## Le produit
Une communauté en ligne où les peintres et artistes mauritaniens publient leurs œuvres,
et où les clients parcourent la galerie, likent, mettent en favori, filtrent par catégorie / prix
et contactent l'artiste pour acheter.

## Stack (ne pas en sortir)
- **Backend : Supabase** (Postgres + Auth + Storage + Realtime). Accès via le MCP `supabase`.
- **Frontend : Vite + React (JavaScript, pas TypeScript) + React Router + `@supabase/supabase-js`.**
  - CSS simple dans `src/styles.css` avec des variables CSS (voir Design). PAS de Tailwind, PAS de librairie
    de composants (shadcn, MUI, Chakra...) : c'est ce qui donne le « look IA ».
  - Icônes : `lucide-react` uniquement (cœur, étoile, recherche, téléphone).
  - Client Supabase unique dans `src/lib/supabase.js`, lu depuis `import.meta.env.VITE_SUPABASE_URL`
    et `VITE_SUPABASE_ANON_KEY` (clé publishable/anon, jamais la `service_role`).
  - Le frontend est à la racine du dépôt (package.json, src/), à côté du dossier supabase/.
- **Hébergement : Vercel**, relié au même dépôt GitHub : chaque push sur `main` redéploie le site.
  Ajouter `vercel.json` avec une réécriture de toutes les routes vers `/index.html` (SPA).
- Contact artiste : bouton WhatsApp `https://wa.me/<whatsapp>?text=...` + messagerie interne (table `messages`).
- Prix en **MRU** (ouguiya), affichés `12 000 MRU`.

## Règle Git du challenge (OBLIGATOIRE)
Les commits doivent être séparés et répartis sur toute la durée de l'épreuve, pour prouver
que le travail est fait pendant le challenge.
- Le dépôt est créé **au début de l'épreuve**, pas avant.
- **Un commit par étape terminée et testée**, jamais un seul gros commit à la fin.
- Messages en français, préfixés : `feat(db):`, `feat(ui):`, `fix:`, `docs:`, `chore:`.
- Le projet Supabase est lié au dépôt GitHub (intégration GitHub, « Deploy to production » sur `main`).
  Donc une migration = un fichier `supabase/migrations/<AAAAMMJJHHMMSS>_<nom>.sql`, committé et poussé :
  **c'est le push qui l'applique sur Supabase.**
- NE PAS appliquer en plus la migration via le MCP (`apply_migration` / `execute_sql`) : elle serait appliquée
  deux fois et l'historique des migrations divergerait. Le MCP sert à VÉRIFIER (lister les tables, lire les logs).
- Ne jamais modifier une migration déjà poussée : pour corriger, créer une nouvelle migration.
- Après chaque page terminée : mettre à jour `docs/JOURNAL.md` (ce qui a été construit, heure)
  et ajouter une capture dans `docs/captures/`, puis committer.
- Pousser (`git push`) après chaque commit.
- Ne jamais committer `.env`, des clés Supabase `service_role` ou des mots de passe.
- Ne pas réécrire l'historique (pas de `rebase`, `squash` ni `push --force`).
- Ne committer qu'à la demande de l'utilisatrice, avec son identité Git.

## Base de données (référence : `supabase/steps/01` à `05`, une migration par étape)
- `profiles` (id = auth.users.id, full_name, role 'artist'|'client', bio, city, avatar_url, whatsapp)
- `categories` (id, name, slug)
- `artworks` (id, artist_id, category_id, title, label, description, image_url, image_path, price_mru, dimensions, is_sold)
- `likes` (user_id, artwork_id) — `favorites` (user_id, artwork_id)
- `messages` (artwork_id, sender_id, receiver_id, content, read_at)
- Vue **`artworks_feed`** : œuvre + artiste + catégorie + `like_count`, `liked_by_me`, `is_favorite`.
  → La galerie lit cette vue, pas la table brute.
- Storage : buckets publics `artworks` et `avatars`, chemin **`<user_id>/<fichier>`** (imposé par les RLS).
- Inscription : passer `full_name` et `role` dans les metadata ; un trigger crée le profil.

- `label` = légende courte (60 caractères max) affichée sous l'image sur les cartes et la page détail ;
  `description` = texte plus long, affiché seulement sur la page détail.

## Déploiement
- Le site se redéploie tout seul sur Vercel à chaque push. Premier déploiement vérifié dès que la Galerie
  fonctionne (~minute 30). Il y a toujours une version en ligne qui marche.
- Au premier déploiement : ajouter l'URL publiée dans Supabase > Authentication > URL Configuration
  (Site URL + Redirect URLs) et mettre le lien dans README.md.
- Tester chaque version sur le lien Vercel, pas seulement en local (`npm run dev`).
- Avant chaque push : `npm run build` doit passer sans erreur, sinon Vercel échoue.

## Pages / routes (ordre de priorité)
1. **Galerie** (accueil) : grille d'œuvres, filtre catégorie, recherche titre, tri prix / récents / populaires.
2. **Détail œuvre** : grande image, prix, artiste, ❤ like, ⭐ favori, « Contacter l'artiste ».
3. **Connexion / Inscription** (choix artiste ou client).
4. **Publier une œuvre** (artistes) : upload image → Storage, puis insert dans `artworks`.
5. **Profil artiste** : bio, ville, ses œuvres.
6. **Mes favoris**.
7. (bonus) **Messages** en temps réel.

## Règles de travail
- Toujours vérifier l'état réel (lister tables / pages) avant de modifier.
- Petites étapes, une page à la fois ; tester avec `npm run dev` après chaque page.
- Ne jamais désactiver les RLS pour « faire marcher » : corriger la policy.
- Langue de l'interface : français (option : textes arabes pour le titre).
- Design : voir la section « Design » ci-dessous. Elle est PRIORITAIRE sur tes habitudes.

## Design (TRÈS IMPORTANT pour l'utilisatrice)
Objectif : un front **simple, clair, sobre**, qui ressemble à un site fait à la main par une
étudiante, pas à un template généré par IA. Les œuvres sont la vedette, l'interface s'efface.

### Palette (n'en sors pas)
| Rôle | Couleur |
|---|---|
| Fond de page | `#FAF8F4` (blanc cassé) |
| Cartes, header | `#FFFFFF` |
| Texte principal | `#2B2A28` |
| Texte secondaire | `#6B6760` |
| Bordures | `#E6E1D8` |
| Accent (boutons, liens, cœur actif) | `#B5653A` (terre cuite) |
| Accent au survol | `#94502C` |

Une seule couleur d'accent. Pas de deuxième couleur vive.

### Typographie
- Titres : **Lora** (serif, rappelle une galerie). Texte et boutons : **Source Sans 3**.
- Tailles : titre de page 28 px, titre de carte 16 px, texte 15 px. Graisse 400 et 600 seulement.

### À faire
- Mise en page alignée à gauche, largeur max 1200 px, grille de 3 colonnes (2 sur tablette, 1 sur mobile).
- Espacements réguliers en multiples de 8 px (8, 16, 24, 32).
- Cartes : fond blanc, bordure 1 px `#E6E1D8`, coins arrondis 6 px, **pas d'ombre** (ou une ombre très légère au survol).
- Boutons : rectangles arrondis 4 px, texte court. Bouton principal plein terre cuite, secondaire avec simple bordure.
- Header simple : nom du site à gauche, 3 ou 4 liens texte à droite (Galerie, Publier, Mes favoris, Connexion).
- Footer d'une ligne : « Fenn — galerie des artistes de Mauritanie · 2026 ».
- Textes naturels et concrets, comme écrits par une personne : « Publier une œuvre », « Contacter l'artiste »,
  « Aucune œuvre dans cette catégorie pour l'instant. »
- Icônes : seulement celles utiles (cœur, étoile, WhatsApp, recherche), fines et monochromes.

### À NE PAS faire (signes typiques d'un site « fait par IA »)
- Pas de dégradés, pas de violet / bleu néon, pas de fonds sombres, pas d'effet verre (glassmorphism).
- Pas d'emoji dans l'interface, pas d'icône ✨ « étincelles », pas de badges « Nouveau ! » partout.
- Pas de grand hero plein écran avec un slogan marketing (« Découvrez l'avenir de l'art… »).
  À la place : un titre simple (« Galerie ») et une phrase d'intro d'une ligne au-dessus de la grille.
- Pas de coins très arrondis (> 8 px), pas d'ombres fortes, pas d'animations ni de transitions décoratives.
- Pas de sections inutiles (« Pourquoi nous choisir », témoignages, statistiques inventées).
- Pas de texte de remplissage type « Lorem ipsum » ni de phrases creuses.
- Pas de police Inter partout ni de titres en dégradé.

Avant de terminer chaque page, relis-la contre cette liste et corrige ce qui ne respecte pas les règles.
