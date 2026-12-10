-- Étape 02b : catégories de départ (en migration, car seed.sql n'est pas appliqué en production)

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
