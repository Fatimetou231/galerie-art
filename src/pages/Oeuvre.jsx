import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams, useLocation } from 'react-router-dom'
import { Heart, Star, Phone } from 'lucide-react'
import { supabase } from '../lib/supabase'
import { useSession } from '../lib/useSession'
import { formatPrix } from '../lib/format'

export default function Oeuvre() {
  const { id } = useParams()
  const { user, loading: sessionEnCours } = useSession()
  const navigate = useNavigate()
  const location = useLocation()
  const [oeuvre, setOeuvre] = useState(null)
  const [chargement, setChargement] = useState(true)
  const [erreur, setErreur] = useState(null)
  const [envoi, setEnvoi] = useState(false)

  useEffect(() => {
    if (sessionEnCours) return // attendre la session pour avoir liked_by_me / is_favorite justes
    let annule = false
    setChargement(true)
    supabase
      .from('artworks_feed')
      .select('*')
      .eq('id', id)
      .maybeSingle()
      .then(({ data, error }) => {
        if (annule) return
        if (error) setErreur("Impossible de charger cette œuvre.")
        setOeuvre(data)
        setChargement(false)
      })
    return () => {
      annule = true
    }
  }, [id, user?.id, sessionEnCours])

  function exigerConnexion() {
    if (user) return false
    navigate('/connexion', { state: { retour: location.pathname } })
    return true
  }

  async function basculerLike() {
    if (exigerConnexion() || envoi) return
    setEnvoi(true)
    setErreur(null)
    const dejaAime = oeuvre.liked_by_me
    const { error } = dejaAime
      ? await supabase.from('likes').delete().eq('user_id', user.id).eq('artwork_id', oeuvre.id)
      : await supabase.from('likes').insert({ user_id: user.id, artwork_id: oeuvre.id })
    if (error) {
      setErreur("Le « J'aime » n'a pas pu être enregistré.")
    } else {
      setOeuvre({
        ...oeuvre,
        liked_by_me: !dejaAime,
        like_count: oeuvre.like_count + (dejaAime ? -1 : 1),
      })
    }
    setEnvoi(false)
  }

  async function basculerFavori() {
    if (exigerConnexion() || envoi) return
    setEnvoi(true)
    setErreur(null)
    const dejaFavori = oeuvre.is_favorite
    const { error } = dejaFavori
      ? await supabase.from('favorites').delete().eq('user_id', user.id).eq('artwork_id', oeuvre.id)
      : await supabase.from('favorites').insert({ user_id: user.id, artwork_id: oeuvre.id })
    if (error) {
      setErreur("Le favori n'a pas pu être enregistré.")
    } else {
      setOeuvre({ ...oeuvre, is_favorite: !dejaFavori })
    }
    setEnvoi(false)
  }

  if (chargement) return <p className="muted">Chargement…</p>
  if (!oeuvre) {
    return (
      <section>
        <p className="muted">{erreur ?? 'Cette œuvre n’existe pas ou a été retirée.'}</p>
        <Link to="/">Retour à la galerie</Link>
      </section>
    )
  }

  const numero = (oeuvre.artist_whatsapp ?? '').replace(/\D/g, '')
  const message = `Bonjour, je suis intéressé(e) par votre œuvre « ${oeuvre.title} » vue sur Fenn : ${window.location.href}`
  const lienWhatsApp = numero ? `https://wa.me/${numero}?text=${encodeURIComponent(message)}` : null

  return (
    <section>
      <Link to="/" className="retour">← Retour à la galerie</Link>

      <div className="detail">
        <div className="detail-image">
          <img src={oeuvre.image_url} alt={oeuvre.title} />
        </div>

        <div className="detail-infos">
          <h1>{oeuvre.title}</h1>
          {oeuvre.label && <p className="detail-label">{oeuvre.label}</p>}

          <p className="detail-prix">{oeuvre.is_sold ? 'Vendue' : formatPrix(oeuvre.price_mru)}</p>

          <dl className="detail-liste">
            <dt>Artiste</dt>
            <dd>
              <Link to={`/artiste/${oeuvre.artist_id}`}>{oeuvre.artist_name}</Link>
              {oeuvre.artist_city && <span className="muted"> · {oeuvre.artist_city}</span>}
            </dd>
            {oeuvre.category_name && (
              <>
                <dt>Catégorie</dt>
                <dd>{oeuvre.category_name}</dd>
              </>
            )}
            {oeuvre.dimensions && (
              <>
                <dt>Dimensions</dt>
                <dd>{oeuvre.dimensions}</dd>
              </>
            )}
          </dl>

          <div className="detail-actions">
            <button
              type="button"
              className={oeuvre.liked_by_me ? 'btn-icone actif' : 'btn-icone'}
              onClick={basculerLike}
              disabled={envoi}
              aria-pressed={oeuvre.liked_by_me}
            >
              <Heart size={18} strokeWidth={1.5} fill={oeuvre.liked_by_me ? 'currentColor' : 'none'} />
              {oeuvre.like_count} j'aime
            </button>
            <button
              type="button"
              className={oeuvre.is_favorite ? 'btn-icone actif' : 'btn-icone'}
              onClick={basculerFavori}
              disabled={envoi}
              aria-pressed={oeuvre.is_favorite}
            >
              <Star size={18} strokeWidth={1.5} fill={oeuvre.is_favorite ? 'currentColor' : 'none'} />
              {oeuvre.is_favorite ? 'Dans mes favoris' : 'Ajouter aux favoris'}
            </button>
          </div>

          {!oeuvre.is_sold &&
            (lienWhatsApp ? (
              <a className="btn" href={lienWhatsApp} target="_blank" rel="noreferrer">
                <Phone size={18} strokeWidth={1.5} />
                Contacter sur WhatsApp
              </a>
            ) : (
              <p className="muted">L'artiste n'a pas encore indiqué de numéro WhatsApp.</p>
            ))}

          {erreur && <p className="erreur">{erreur}</p>}

          {oeuvre.description && (
            <div className="detail-description">
              <h2>À propos de l'œuvre</h2>
              <p>{oeuvre.description}</p>
            </div>
          )}
        </div>
      </div>
    </section>
  )
}
