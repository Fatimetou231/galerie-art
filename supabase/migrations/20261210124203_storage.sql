-- Étape 04 : appliquer puis committer séparément

-- ---------- 8. STORAGE (images des œuvres + avatars) ----------
insert into storage.buckets (id, name, public)
values ('artworks', 'artworks', true), ('avatars', 'avatars', true)
on conflict (id) do nothing;

-- Convention de chemin : <user_id>/<nom-fichier>  (ex : 3f2a.../toile-01.jpg)
create policy "storage_public_read" on storage.objects for select
  using (bucket_id in ('artworks', 'avatars'));
create policy "storage_upload_own_folder" on storage.objects for insert to authenticated
  with check (bucket_id in ('artworks', 'avatars')
              and (storage.foldername(name))[1] = auth.uid()::text);
create policy "storage_update_own_folder" on storage.objects for update to authenticated
  using (bucket_id in ('artworks', 'avatars')
         and (storage.foldername(name))[1] = auth.uid()::text);
create policy "storage_delete_own_folder" on storage.objects for delete to authenticated
  using (bucket_id in ('artworks', 'avatars')
         and (storage.foldername(name))[1] = auth.uid()::text);
