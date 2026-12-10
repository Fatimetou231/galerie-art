import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { Phone } from 'lucide-react'
import { supabase } from '../lib/supabase'
import { useSession } from '../lib/useSession'
import ArtworkCard from '../components/ArtworkCard'

export default function Artiste() {
  const { id } = useParams()
  const { user } = useSession()
  const [profil, setProfil] = useState(null)
  const [oeuvres, setOeuvres] = useState([])
  const [chargement, setChargement] = useState(true)
  const [edition, setEdition] = useState(false)
  const [form, setForm] = useState({ bio: '', city: '', whatsapp: '' })
  const [erreur, setErreur] = useState(null)
  const [envoi, setEnvoi] = useState(false)

  useEffect(() => {
    let annule = false
    setChargement(true)
    Promise.all([
      supabase.from('profiles').select('id, full_name, role, bio, city, avatar_url, whatsapp').eq('id', id).maybeSingle(),
      supabase.from('artworks_feed').select('*').eq('artist_id', id).order('created_at', { ascending: false }),
    ]).then(([p, o]) => {
      if (annule) return
      setProfil(p.data)
      setOeuvres(o.data ?? [])
      setChargement(false)
    })
    return () => {
      annule = true
    }
  }, [id])

  const estMoi = user?.id === id

  function ouvrirEdition() {
    setForm({ bio: profil.bio ?? '', city: profil.city ?? '', whatsapp: profil.whatsapp ?? '' })
    setErreur(null)
    setEdition(true)
  }

  async function enregistrer(e) {
    e.preventDefault()
    setEnvoi(true)
    setErreur(null)
    const valeurs = {
      bio: form.bio.trim() || null,
      city: form.city.trim() || null,
      whatsapp: form.whatsapp.replace(/\D/g, '') || null,
    }
    const { error } = await supabase.from('profiles').update(valeurs).eq('id', id)
    setEnvoi(false)
    if (error) return setErreur("Le profil n'a pas pu être enregistré.")
    setProfil({ ...profil, ...valeurs })
    setEdition(false)
  }

  if (chargement) return <p className="muted">Chargement…</p>
  if (!profil) {
    return (
      <section>
        <p className="muted">Cet artiste n'existe pas.</p>
        <Link to="/">Retour à la galerie</Link>
      </section>
    )
  }

  const numero = (profil.whatsapp ?? '').replace(/\D/g, '')
  const lienWhatsApp = numero
    ? `https://wa.me/${numero}?text=${encodeURIComponent(`Bonjour ${profil.full_name ?? ''}, j'ai vu vos œuvres sur Fenn.`)}`
    : null

  return (
    <section>
      <div className="profil">
        {profil.avatar_url ? (
          <img className="avatar" src={profil.avatar_url} alt="" />
        ) : (
          <div className="avatar avatar-vide" aria-hidden="true">
            {(profil.full_name ?? '?').charAt(0).toUpperCase()}
          </div>
        )}
        <div className="profil-infos">
          <h1>{profil.full_name}</h1>
          <p className="muted">
            {profil.role === 'artist' ? 'Artiste' : 'Membre'}
            {profil.city && ` · ${profil.city}`}
          </p>

          {edition ? (
            <form className="formulaire profil-form" onSubmit={enregistrer}>
              <label>
                Présentation
                <textarea rows={4} value={form.bio} onChange={(e) => setForm({ ...form, bio: e.target.value })} />
              </label>
              <label>
                Ville
                <input value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} placeholder="Nouakchott" />
              </label>
              <label>
                Numéro WhatsApp (avec indicatif, ex : 22236000000)
                <input inputMode="tel" value={form.whatsapp} onChange={(e) => setForm({ ...form, whatsapp: e.target.value })} />
              </label>
              {erreur && <p className="erreur">{erreur}</p>}
              <div className="detail-actions">
                <button className="btn" disabled={envoi}>{envoi ? 'Enregistrement…' : 'Enregistrer'}</button>
                <button type="button" className="btn btn-secondaire" onClick={() => setEdition(false)}>
                  Annuler
                </button>
              </div>
            </form>
          ) : (
            <>
              {profil.bio ? (
                <p className="profil-bio">{profil.bio}</p>
              ) : (
                estMoi && <p className="muted">Ajoutez quelques mots sur vous et votre travail.</p>
              )}
              <div className="detail-actions">
                {lienWhatsApp && !estMoi && (
                  <a className="btn" href={lienWhatsApp} target="_blank" rel="noreferrer">
                    <Phone size={18} strokeWidth={1.5} />
                    Contacter sur WhatsApp
                  </a>
                )}
                {estMoi && (
                  <button type="button" className="btn btn-secondaire" onClick={ouvrirEdition}>
                    Modifier mon profil
                  </button>
                )}
              </div>
            </>
          )}
        </div>
      </div>

      {profil.role === 'artist' && (
        <>
          <h2 className="section-titre">
            {oeuvres.length > 0 ? `Œuvres (${oeuvres.length})` : 'Œuvres'}
          </h2>
          {oeuvres.length === 0 ? (
            <p className="muted">
              {estMoi ? (
                <>
                  Vous n'avez encore rien publié. <Link to="/publier">Publier une œuvre</Link>
                </>
              ) : (
                'Cet artiste n’a pas encore publié d’œuvre.'
              )}
            </p>
          ) : (
            <div className="grille">
              {oeuvres.map((o) => (
                <ArtworkCard key={o.id} oeuvre={o} />
              ))}
            </div>
          )}
        </>
      )}
    </section>
  )
}
