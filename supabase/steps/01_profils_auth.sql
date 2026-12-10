-- Étape 01 : appliquer puis committer séparément

-- ---------- 1. PROFILS (artistes + clients) ----------
create table if not exists public.profiles (
  id          uuid primary key references auth.users(id) on delete cascade,
  full_name   text,
  role        text not null default 'client' check (role in ('artist', 'client')),
  bio         text,
  city        text,                       -- Nouakchott, Nouadhibou, Atar...
  avatar_url  text,
  whatsapp    text,                       -- ex : 22236000000 (pour le lien wa.me)
  created_at  timestamptz not null default now()
);

-- Profil créé automatiquement à l'inscription.
-- Le frontend (supabase.auth.signUp, options.data) envoie full_name et role dans les metadata.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, full_name, role)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'full_name', split_part(new.email, '@', 1)),
    case when new.raw_user_meta_data ->> 'role' = 'artist' then 'artist' else 'client' end
  );
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

alter table public.profiles   enable row level security;
create policy "profiles_read_all"   on public.profiles for select using (true);
create policy "profiles_update_own" on public.profiles for update
  using (auth.uid() = id) with check (auth.uid() = id);

-- catégories : lecture publique
