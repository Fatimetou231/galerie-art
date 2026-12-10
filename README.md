# Kit de préparation — Supabase Builder (1h20)

**Site en ligne : https://galerie-art-fatimetou.vercel.app**
**Idée :** galerie d'art communautaire pour les artistes mauritaniens (upload, likes, catégories, prix, favoris, label, contact artiste).
**WeWeb est interdit** : le frontend est codé en React par Claude Code.

## 1. La stack
| Besoin | Outil |
|---|---|
| Base de données, API | **Supabase Postgres** (tables + RLS) |
| Comptes artistes / clients | **Supabase Auth** (email + mot de passe) |
| Images | **Supabase Storage** (buckets `artworks`, `avatars`) |
| Frontend | **Vite + React** + `@supabase/supabase-js` + React Router, CSS simple |
| Hébergement | **Vercel**, relié au dépôt GitHub (redéploie à chaque push) |
| Migrations | **Intégration GitHub de Supabase** (applique les migrations à chaque push sur `main`) |
| Contact artiste | Lien WhatsApp `wa.me` |
| Agent IA | **Claude Code** + MCP Supabase |

## 2. Prérequis (à faire maintenant)
1. **Node.js LTS** installé : `node --version` (sinon nodejs.org).
2. **Git** + identité :
   ```bash
   git config --global user.name "Ton Nom"
   git config --global user.email "ton-email-github"
   ```
3. Comptes : **Supabase** (projet `galerie-art`, note le *project ref*), **GitHub**, **Vercel** (connecte-toi avec GitHub).
4. **Claude Code** : `irm https://claude.ai/install.ps1 | iex` (PowerShell), puis `claude --version`.
5. Dans le dossier du kit, mets ton project ref dans `.mcp.json`, lance `claude`, tape `/mcp` → **supabase** → *Authenticate*.
6. Dossier `images-test` : 6 à 8 images avec un label et une description chacune.

## 3. Règles du challenge
- Commits séparés tout au long de l'épreuve : le dépôt est créé au début, un commit par étape.
- Projet Supabase lié au dépôt GitHub : une migration = un fichier dans `supabase/migrations/` = un commit = un push.
- Déploiement : Vercel en ligne dès la minute 20, puis mis à jour à chaque push.

## 4. Le jour J
Suis `PROMPTS.md` (minuté sur 80 min). Garde ouverts : Claude Code, le dashboard Supabase, Vercel, le site en local.

## Contenu du kit
- `CLAUDE.md` — contexte, stack, règles Git, déploiement, design (lu automatiquement par Claude Code)
- `.mcp.json` — connexion au MCP Supabase
- `supabase/steps/` — le schéma en 6 migrations de référence (01, 02, 02b, 03, 04, 05 bonus messages)
- `supabase/seed.sql` — œuvres de démo (optionnel, à lancer dans le SQL Editor)
- `PROMPTS.md` — prompts prêts à coller, minutés
