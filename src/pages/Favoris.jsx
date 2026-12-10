import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { useSession } from '../lib/useSession'
import ArtworkCard from '../components/ArtworkCard'

export default function Favoris() {
  const { user, loading } = useSession()
  const [oeuvres, setOeuvres] = useState([])
  const [chargement, setChargement] = useState(true)
  const [erreur, setErreur] = useState(null)

  useEffect(() => {
    if (!user) return
    setChargement(true)
    supabase
      .from('artworks_feed')
      .select('*')
      .eq('is_favorite', true)
      .order('created_at', { ascending: false })
      .then(({ data, error }) => {
        if (error) setErreur('Impossible de charger vos favoris.')
        setOeuvres(data ?? [])
        setChargement(false)
      })
  }, [user])

  if (loading) return <p className="muted">Chargement…</p>

  if (!user) {
    return (
      <section>
        <h1>Mes favoris</h1>
        <p className="muted">
          Connectez-vous pour retrouver les œuvres que vous avez mises de côté.{' '}
          <Link to="/connexion" state={{ retour: '/favoris' }}>Se connecter</Link>
        </p>
      </section>
    )
  }

  return (
    <section>
      <h1>Mes favoris</h1>
      <p className="muted intro">Les œuvres que vous avez mises de côté.</p>
      {chargement ? (
        <p className="muted">Chargement…</p>
      ) : erreur ? (
        <p className="erreur">{erreur}</p>
      ) : oeuvres.length === 0 ? (
        <p className="muted">
          Vous n'avez pas encore de favori. Sur la page d'une œuvre, cliquez sur « Ajouter aux favoris ».{' '}
          <Link to="/">Voir la galerie</Link>
        </p>
      ) : (
        <div className="grille">
          {oeuvres.map((o) => (
            <ArtworkCard key={o.id} oeuvre={o} />
          ))}
        </div>
      )}
    </section>
  )
}
