import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { supabase } from '../lib/supabase'

export default function Inscription() {
  const navigate = useNavigate()
  const location = useLocation()
  const [form, setForm] = useState({ nom: '', email: '', motDePasse: '', role: 'client', whatsapp: '', ville: '' })
  const [erreur, setErreur] = useState(null)
  const [info, setInfo] = useState(null)
  const [envoi, setEnvoi] = useState(false)

  const maj = (champ) => (e) => setForm({ ...form, [champ]: e.target.value })

  async function soumettre(e) {
    e.preventDefault()
    setEnvoi(true)
    setErreur(null)
    const { data, error } = await supabase.auth.signUp({
      email: form.email,
      password: form.motDePasse,
      options: { data: { full_name: form.nom, role: form.role } },
    })
    if (error) {
      setEnvoi(false)
      setErreur(error.message.includes('Password') ? 'Mot de passe trop court (6 caractères minimum).' : 'Inscription impossible : ' + error.message)
      return
    }
    if (!data.session) {
      setEnvoi(false)
      setInfo('Compte créé. Ouvrez l’email de confirmation reçu, puis connectez-vous.')
      return
    }
    // Le profil est créé par le trigger ; on complète WhatsApp et ville.
    const whatsapp = form.whatsapp.replace(/\D/g, '')
    if (whatsapp || form.ville) {
      await supabase
        .from('profiles')
        .update({ whatsapp: whatsapp || null, city: form.ville || null })
        .eq('id', data.user.id)
    }
    navigate(location.state?.retour ?? (form.role === 'artist' ? '/publier' : '/'))
  }

  return (
    <section className="formulaire">
      <h1>Créer un compte</h1>
      <form onSubmit={soumettre}>
        <fieldset className="choix-role">
          <legend>Vous êtes</legend>
          <label>
            <input type="radio" name="role" value="artist" checked={form.role === 'artist'} onChange={maj('role')} />
            Artiste
          </label>
          <label>
            <input type="radio" name="role" value="client" checked={form.role === 'client'} onChange={maj('role')} />
            Client
          </label>
        </fieldset>
        <label>
          Nom complet
          <input required value={form.nom} onChange={maj('nom')} />
        </label>
        <label>
          Email
          <input type="email" required value={form.email} onChange={maj('email')} />
        </label>
        <label>
          Mot de passe
          <input type="password" required minLength={6} value={form.motDePasse} onChange={maj('motDePasse')} />
        </label>
        {form.role === 'artist' && (
          <>
            <label>
              Numéro WhatsApp (avec indicatif, ex : 22236000000)
              <input inputMode="tel" value={form.whatsapp} onChange={maj('whatsapp')} />
            </label>
            <label>
              Ville
              <input value={form.ville} onChange={maj('ville')} placeholder="Nouakchott" />
            </label>
          </>
        )}
        {erreur && <p className="erreur">{erreur}</p>}
        {info && <p className="info">{info}</p>}
        <button className="btn" disabled={envoi}>{envoi ? 'Création…' : 'Créer mon compte'}</button>
      </form>
      <p className="muted">
        Déjà inscrit ? <Link to="/connexion" state={location.state}>Se connecter</Link>
      </p>
    </section>
  )
}
