import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { supabase } from '../lib/supabase'

export default function Connexion() {
  const navigate = useNavigate()
  const location = useLocation()
  const [email, setEmail] = useState('')
  const [motDePasse, setMotDePasse] = useState('')
  const [erreur, setErreur] = useState(null)
  const [envoi, setEnvoi] = useState(false)

  async function soumettre(e) {
    e.preventDefault()
    setEnvoi(true)
    setErreur(null)
    const { error } = await supabase.auth.signInWithPassword({ email, password: motDePasse })
    setEnvoi(false)
    if (error) {
      setErreur(
        error.message.includes('Email not confirmed')
          ? 'Votre adresse email n’est pas encore confirmée.'
          : 'Email ou mot de passe incorrect.'
      )
      return
    }
    navigate(location.state?.retour ?? '/')
  }

  return (
    <section className="formulaire">
      <h1>Connexion</h1>
      <form onSubmit={soumettre}>
        <label>
          Email
          <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
        </label>
        <label>
          Mot de passe
          <input type="password" required value={motDePasse} onChange={(e) => setMotDePasse(e.target.value)} />
        </label>
        {erreur && <p className="erreur">{erreur}</p>}
        <button className="btn" disabled={envoi}>{envoi ? 'Connexion…' : 'Se connecter'}</button>
      </form>
      <p className="muted">
        Pas encore de compte ? <Link to="/inscription" state={location.state}>Créer un compte</Link>
      </p>
    </section>
  )
}
