-- Étape 05 : appliquer puis committer séparément

-- ---------- 5. MESSAGES (client -> artiste, à propos d'une œuvre) ----------
create table if not exists public.messages (
  id           uuid primary key default gen_random_uuid(),
  artwork_id   uuid references public.artworks(id) on delete set null,
  sender_id    uuid not null references public.profiles(id) on delete cascade,
  receiver_id  uuid not null references public.profiles(id) on delete cascade,
  content      text not null check (length(content) between 1 and 2000),
  read_at      timestamptz,
  created_at   timestamptz not null default now()
);
create index if not exists messages_receiver_idx on public.messages (receiver_id, created_at desc);

alter table public.messages   enable row level security;

-- profils : lecture publique, modification de son propre profil
create policy "messages_read_participants" on public.messages for select to authenticated
  using (auth.uid() in (sender_id, receiver_id));
create policy "messages_send" on public.messages for insert to authenticated
  with check (sender_id = auth.uid() and receiver_id <> auth.uid());
create policy "messages_mark_read" on public.messages for update to authenticated
  using (receiver_id = auth.uid()) with check (receiver_id = auth.uid());

-- ---------- 9. REALTIME (messagerie en direct) ----------
alter publication supabase_realtime add table public.messages;
