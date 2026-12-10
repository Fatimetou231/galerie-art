import { useEffect, useState } from 'react'
import { Search } from 'lucide-react'
import { supabase } from '../lib/supabase'
import ArtworkCard from '../components/ArtworkCard'

const TRIS = {
  recents: { label: 'Plus récentes', colonne: 'created_at', croissant: false },
  prix_asc: { label: 'Prix croissant', colonne: 'price_mru', croissant: true },
  prix_desc: { label: 'Prix décroissant', colonne: 'price_mru', croissant: false },
  populaires: { label: 'Les plus aimées', colonne: 'like_count', croissant: false },
}

export default function Galerie() {
  const [categories, setCategories] = useState([])
  const [categorie, setCategorie] = useState(null) // id ou null = toutes
  const [recherche, setRecherche] = useState('')
  const [termes, setTermes] = useState('') // recherche appliquée (après une courte pause)
  const [tri, setTri] = useState('recents')
  const [oeuvres, setOeuvres] = useState([])
  const [chargement, setChargement] = useState(true)
  const [erreur, setErreur] = useState(null)

  useEffect(() => {
    supabase
      .from('categories')
      .select('id, name, slug')
      .order('name')
      .then(({ data }) => setCategories(data ?? []))
  }, [])

  useEffect(() => {
    const t = setTimeout(() => setTermes(recherche.trim()), 300)
    return () => clearTimeout(t)
  }, [recherche])

  useEffect(() => {
    let annule = false
    async function charger() {
      setChargement(true)
      setErreur(null)
      const { colonne, croissant } = TRIS[tri]
      let requete = supabase
        .from('artworks_feed')
        .select('*')
        .order(colonne, { ascending: croissant, nullsFirst: false })
        .order('created_at', { ascending: false })
      if (categorie) requete = requete.eq('category_id', categorie)
      if (termes) requete = requete.ilike('title', `%${termes}%`)
      const { data, error } = await requete
      if (annule) return
      if (error) setErreur("Impossible de charger les œuvres. Réessayez dans un instant.")
      setOeuvres(data ?? [])
      setChargement(false)
    }
    charger()
    return () => {
      annule = true
    }
  }, [categorie, termes, tri])

  const nomCategorie = categories.find((c) => c.id === categorie)?.name

  return (
    <section>
      <h1>Galerie</h1>
      <p className="muted intro">
        Peintures, calligraphies et dessins d'artistes mauritaniens, à voir et à acheter directement auprès d'eux.
      </p>

      <div className="filtres">
        <label className="recherche">
          <Search size={16} strokeWidth={1.5} />
          <input
            type="search"
            placeholder="Rechercher un titre"
            value={recherche}
            onChange={(e) => setRecherche(e.target.value)}
          />
        </label>
        <select value={tri} onChange={(e) => setTri(e.target.value)} aria-label="Trier">
          {Object.entries(TRIS).map(([cle, t]) => (
            <option key={cle} value={cle}>{t.label}</option>
          ))}
        </select>
      </div>

      <div className="chips">
        <button
          type="button"
          className={categorie === null ? 'chip actif' : 'chip'}
          onClick={() => setCategorie(null)}
        >
          Toutes
        </button>
        {categories.map((c) => (
          <button
            key={c.id}
            type="button"
            className={categorie === c.id ? 'chip actif' : 'chip'}
            onClick={() => setCategorie(c.id)}
          >
            {c.name}
          </button>
        ))}
      </div>

      {chargement ? (
        <p className="muted">Chargement des œuvres…</p>
      ) : erreur ? (
        <p className="erreur">{erreur}</p>
      ) : oeuvres.length === 0 ? (
        <p className="muted">
          {termes
            ? `Aucune œuvre ne correspond à « ${termes} ».`
            : nomCategorie
              ? 'Aucune œuvre dans cette catégorie pour l’instant.'
              : 'Aucune œuvre publiée pour l’instant.'}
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
