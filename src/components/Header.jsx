import { Link, NavLink, useNavigate } from 'react-router-dom'
import { Image, Upload, Star, LogIn, LogOut } from 'lucide-react'
import { supabase } from '../lib/supabase'
import { useSession } from '../lib/useSession'

const icone = { size: 16, strokeWidth: 1.5, 'aria-hidden': true }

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
        <Link to="/" className="site-name" aria-label="Fenn, accueil">
          <span className="site-name-arabe" lang="ar" aria-hidden="true">فنّ</span>
          <span className="site-name-latin">Fenn</span>
        </Link>
        <nav className="nav">
          <NavLink to="/" end><Image {...icone} />Galerie</NavLink>
          <NavLink to="/publier"><Upload {...icone} />Publier</NavLink>
          <NavLink to="/favoris"><Star {...icone} />Mes favoris</NavLink>
          {user ? (
            <button type="button" className="link-button" onClick={deconnexion}>
              <LogOut {...icone} />Déconnexion
            </button>
          ) : (
            <NavLink to="/connexion"><LogIn {...icone} />Connexion</NavLink>
          )}
        </nav>
      </div>
    </header>
  )
}
