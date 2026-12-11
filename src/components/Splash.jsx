import { useEffect, useState } from 'react'

const DUREE = 1600
// Affiché à chaque chargement de la page, pas lors de la navigation interne
let dejaAffiche = false

export default function Splash() {
  const [etat, setEtat] = useState(() => (dejaAffiche ? 'fini' : 'visible'))

  useEffect(() => {
    if (etat !== 'visible') return
    dejaAffiche = true
    const t = setTimeout(() => setEtat('sortie'), DUREE)
    return () => clearTimeout(t)
  }, [etat])

  useEffect(() => {
    if (etat !== 'sortie') return
    const t = setTimeout(() => setEtat('fini'), 400)
    return () => clearTimeout(t)
  }, [etat])

  if (etat === 'fini') return null

  return (
    <div
      className={`splash ${etat === 'sortie' ? 'splash-sortie' : ''}`}
      onClick={() => setEtat('sortie')}
      role="presentation"
    >
      <img className="splash-image" src="/splash.png" alt="" />
      <div className="splash-contenu">
        <p className="splash-arabe" lang="ar">فنّ</p>
        <h1 className="splash-nom">Fenn</h1>
        <span className="splash-trait" />
        <p className="splash-sous-titre">Galerie des artistes de Mauritanie</p>
      </div>
    </div>
  )
}
