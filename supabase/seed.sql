-- =====================================================================
--  Données de départ
--  1) Catégories : à lancer juste après schema.sql
--  2) Œuvres de démo : à lancer APRÈS avoir créé au moins un compte
--     artiste dans l'appli (inscription avec role = 'artist').
-- =====================================================================

insert into public.categories (name, slug) values
  ('Peinture à l''huile',  'huile'),
  ('Acrylique',            'acrylique'),
  ('Aquarelle',            'aquarelle'),
  ('Calligraphie arabe',   'calligraphie'),
  ('Dessin & croquis',     'dessin'),
  ('Art du désert',        'desert'),
  ('Portrait',             'portrait'),
  ('Art numérique',        'numerique')
on conflict (slug) do nothing;

-- ---------- Œuvres de démo (images placeholder) ----------
do $$
declare
  v_artist uuid;
begin
  select id into v_artist from public.profiles where role = 'artist' order by created_at limit 1;
  if v_artist is null then
    raise notice 'Aucun profil artiste : crée d''abord un compte artiste, puis relance ce bloc.';
    return;
  end if;

  insert into public.artworks (artist_id, category_id, title, label, description, image_url, price_mru, dimensions)
  values
    (v_artist, (select id from public.categories where slug = 'desert'),
     'Dunes de l''Adrar', 'Huile sur toile, 2025', 'Coucher de soleil sur les dunes près de Chinguetti.',
     'https://picsum.photos/seed/adrar/800/1000', 12000, '60 x 80 cm'),
    (v_artist, (select id from public.categories where slug = 'calligraphie'),
     'Encre et lumière', 'Encre sur papier artisanal', 'Calligraphie maghrébine sur papier artisanal.',
     'https://picsum.photos/seed/calligraphie/800/800', 8500, '50 x 50 cm'),
    (v_artist, (select id from public.categories where slug = 'aquarelle'),
     'Port de pêche de Nouakchott', 'Aquarelle, série Nouakchott', 'Aquarelle des pirogues colorées au marché aux poissons.',
     'https://picsum.photos/seed/pirogues/1000/700', 6000, '40 x 30 cm'),
    (v_artist, (select id from public.categories where slug = 'portrait'),
     'La conteuse', 'Huile sur toile', 'Portrait à l''huile, melhfa indigo.',
     'https://picsum.photos/seed/conteuse/800/1000', 15000, '70 x 90 cm'),
    (v_artist, (select id from public.categories where slug = 'acrylique'),
     'Ouadane', 'Acrylique sur toile', 'Ruines de Ouadane en couleurs vives.',
     'https://picsum.photos/seed/ouadane/900/700', 9000, '80 x 60 cm'),
    (v_artist, (select id from public.categories where slug = 'dessin'),
     'Caravane', 'Fusain sur papier', 'Croquis au fusain d''une caravane de chameaux.',
     'https://picsum.photos/seed/caravane/900/600', 3500, 'A3');
end $$;
