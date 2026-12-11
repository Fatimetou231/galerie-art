import { Routes, Route } from 'react-router-dom'
import Header from './components/Header'
import Footer from './components/Footer'
import Splash from './components/Splash'
import Galerie from './pages/Galerie'
import Oeuvre from './pages/Oeuvre'
import Connexion from './pages/Connexion'
import Inscription from './pages/Inscription'
import Publier from './pages/Publier'
import Favoris from './pages/Favoris'
import Artiste from './pages/Artiste'

export default function App() {
  return (
    <>
      <Splash />
      <Header />
      <main className="container">
        <Routes>
          <Route path="/" element={<Galerie />} />
          <Route path="/oeuvre/:id" element={<Oeuvre />} />
          <Route path="/connexion" element={<Connexion />} />
          <Route path="/inscription" element={<Inscription />} />
          <Route path="/publier" element={<Publier />} />
          <Route path="/favoris" element={<Favoris />} />
          <Route path="/artiste/:id" element={<Artiste />} />
          <Route path="*" element={<p className="muted">Cette page n'existe pas.</p>} />
        </Routes>
      </main>
      <Footer />
    </>
  )
}
