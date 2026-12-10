-- Droits d'accès de l'API (rôles anon et authenticated).
-- Ce projet n'accorde pas automatiquement les droits sur les nouvelles tables :
-- sans ces GRANT, l'API répond "permission denied" avant même d'évaluer les RLS.
-- Les RLS (migrations précédentes) continuent de filtrer les lignes.

-- Lecture publique (visiteurs et membres connectés)
grant select on public.profiles, public.categories, public.artworks, public.likes, public.artworks_feed
  to anon, authenticated;

-- Membres connectés : seulement ce que les policies autorisent
grant update on public.profiles to authenticated;
grant insert, update, delete on public.artworks to authenticated;
grant insert, delete on public.likes to authenticated;
grant select, insert, delete on public.favorites to authenticated;

-- Droits inutiles pour l'API (TRUNCATE ignore les RLS)
revoke truncate, references, trigger
  on public.profiles, public.categories, public.artworks, public.likes, public.favorites, public.artworks_feed
  from anon, authenticated;
