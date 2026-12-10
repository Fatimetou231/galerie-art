-- Étape 02 : appliquer puis committer séparément

-- ---------- 2. CATÉGORIES ----------
create table if not exists public.categories (
  id    serial primary key,
  name  text not null unique,
  slug  text not null unique
);

-- ---------- 3. ŒUVRES ----------
create table if not exists public.artworks (
  id           uuid primary key default gen_random_uuid(),
  artist_id    uuid not null references public.profiles(id) on delete cascade,
  category_id  int references public.categories(id) on delete set null,
  title        text not null,
  label        text check (char_length(label) <= 60),  -- légende courte sous l'image (carte)
  description  text,                                   -- description détaillée (page détail)
  image_url    text not null,             -- URL publique du fichier dans Storage
  image_path   text,                      -- chemin dans le bucket (pour suppression)
  price_mru    numeric(12, 2) check (price_mru >= 0),   -- prix en ouguiya (MRU)
  dimensions   text,                      -- ex : 60 x 80 cm
  is_sold      boolean not null default false,
  created_at   timestamptz not null default now()
);
create index if not exists artworks_artist_idx   on public.artworks (artist_id);
create index if not exists artworks_category_idx on public.artworks (category_id);
create index if not exists artworks_created_idx  on public.artworks (created_at desc);

alter table public.categories enable row level security;
alter table public.artworks   enable row level security;
create policy "categories_read_all" on public.categories for select using (true);

-- œuvres : lecture publique ; seul un artiste gère ses propres œuvres
create policy "artworks_read_all" on public.artworks for select using (true);
create policy "artworks_insert_own_artist" on public.artworks for insert to authenticated
  with check (
    artist_id = auth.uid()
    and exists (select 1 from public.profiles where id = auth.uid() and role = 'artist')
  );
create policy "artworks_update_own" on public.artworks for update to authenticated
  using (artist_id = auth.uid()) with check (artist_id = auth.uid());
create policy "artworks_delete_own" on public.artworks for delete to authenticated
  using (artist_id = auth.uid());

-- likes : compteurs publics ; on ne like / unlike que pour soi
