-- Étape 03 : appliquer puis committer séparément

-- ---------- 4. LIKES & FAVORIS ----------
create table if not exists public.likes (
  user_id     uuid not null references public.profiles(id) on delete cascade,
  artwork_id  uuid not null references public.artworks(id) on delete cascade,
  created_at  timestamptz not null default now(),
  primary key (user_id, artwork_id)
);

create table if not exists public.favorites (
  user_id     uuid not null references public.profiles(id) on delete cascade,
  artwork_id  uuid not null references public.artworks(id) on delete cascade,
  created_at  timestamptz not null default now(),
  primary key (user_id, artwork_id)
);

-- ---------- 6. VUE "FEED" (ce que le frontend affiche dans la galerie) ----------
-- security_invoker = la vue respecte les RLS de l'utilisateur connecté.
create or replace view public.artworks_feed
with (security_invoker = true) as
select
  a.id,
  a.title,
  a.label,
  a.description,
  a.image_url,
  a.price_mru,
  a.dimensions,
  a.is_sold,
  a.created_at,
  a.category_id,
  c.name       as category_name,
  c.slug       as category_slug,
  a.artist_id,
  p.full_name  as artist_name,
  p.city       as artist_city,
  p.avatar_url as artist_avatar,
  p.whatsapp   as artist_whatsapp,
  (select count(*) from public.likes l where l.artwork_id = a.id)::int as like_count,
  exists (select 1 from public.likes l
          where l.artwork_id = a.id and l.user_id = auth.uid())          as liked_by_me,
  exists (select 1 from public.favorites f
          where f.artwork_id = a.id and f.user_id = auth.uid())          as is_favorite
from public.artworks a
join public.profiles p on p.id = a.artist_id
left join public.categories c on c.id = a.category_id;

alter table public.likes      enable row level security;
alter table public.favorites  enable row level security;
create policy "likes_read_all"   on public.likes for select using (true);
create policy "likes_insert_own" on public.likes for insert to authenticated with check (user_id = auth.uid());
create policy "likes_delete_own" on public.likes for delete to authenticated using (user_id = auth.uid());

-- favoris : privés
create policy "favorites_read_own"   on public.favorites for select to authenticated using (user_id = auth.uid());
create policy "favorites_insert_own" on public.favorites for insert to authenticated with check (user_id = auth.uid());
create policy "favorites_delete_own" on public.favorites for delete to authenticated using (user_id = auth.uid());

-- messages : visibles par l'expéditeur et le destinataire seulement
