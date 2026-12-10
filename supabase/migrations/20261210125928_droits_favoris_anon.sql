-- La vue artworks_feed (security_invoker) lit public.favorites pour calculer is_favorite.
-- Le visiteur anonyme doit donc avoir le droit SELECT sur la table ; la policy
-- favorites_read_own (réservée à authenticated) fait qu'il n'y voit aucune ligne.
grant select on public.favorites to anon;
