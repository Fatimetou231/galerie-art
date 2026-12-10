import { Link, NavLink, useNavigate } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { useSession } from '../lib/useSession'

export default function Header() {
  const { user } = useSession()
  const navigate = useNavigate()

  async function deconnexion() {
    await supabase.auth.signOut()
    navigate('/')
  }

  return (
    <header className="site-header">
      <div className="container header-inner">
        <Link to="/" className="site-name">Fenn</Link>
        <nav className="nav">
          <NavLink to="/" end>Galerie</NavLink>
          <NavLink to="/publier">Publier</NavLink>
          <NavLink to="/favoris">Mes favoris</NavLink>
          {user ? (
            <button type="button" className="link-button" onClick={deconnexion}>
              Déconnexion
            </button>
          ) : (
            <NavLink to="/connexion">Connexion</NavLink>
          )}
        </nav>
      </div>
    </header>
  )
}
