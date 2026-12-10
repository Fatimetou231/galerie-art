import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { useSession } from '../lib/useSession'

export default function Publier() {
  const { user, loading } = useSession()
  const navigate = useNavigate()
  const [profil, setProfil] = useState(null)
  const [categories, setCategories] = useState([])
  const [form, setForm] = useState({ titre: '', label: '', description: '', categorie: '', prix: '', dimensions: '' })
  const [fichier, setFichier] = useState(null)
  const [erreur, setErreur] = useState(null)
  const [envoi, setEnvoi] = useState(false)

  useEffect(() => {
    supabase.from('categories').select('id, name').order('name').then(({ data }) => setCategories(data ?? []))
  }, [])

  useEffect(() => {
    if (!user) return
    supabase.from('profiles').select('role, full_name').eq('id', user.id).maybeSingle().then(({ data }) => setProfil(data))
  }, [user])

  const maj = (champ) => (e) => setForm({ ...form, [champ]: e.target.value })

  async function soumettre(e) {
    e.preventDefault()
    if (!fichier) return setErreur('Choisissez une image.')
    setEnvoi(true)
    setErreur(null)

    const extension = fichier.name.split('.').pop().toLowerCase()
    const chemin = `${user.id}/${Date.now()}.${extension}`
    const { error: erreurUpload } = await supabase.storage.from('artworks').upload(chemin, fichier, {
      contentType: fichier.type,
    })
    if (erreurUpload) {
      setEnvoi(false)
      return setErreur("L'image n'a pas pu être envoyée : " + erreurUpload.message)
    }
    const { data: url } = supabase.storage.from('artworks').getPublicUrl(chemin)

    const { data, error } = await supabase
      .from('artworks')
      .insert({
        artist_id: user.id,
        title: form.titre.trim(),
        label: form.label.trim() || null,
        description: form.description.trim() || null,
        category_id: form.categorie ? Number(form.categorie) : null,
        price_mru: form.prix === '' ? null : Number(form.prix),
        dimensions: form.dimensions.trim() || null,
        image_url: url.publicUrl,
        image_path: chemin,
      })
      .select('id')
      .single()
    if (error) {
      await supabase.storage.from('artworks').remove([chemin])
      setEnvoi(false)
      return setErreur("L'œuvre n'a pas pu être enregistrée : " + error.message)
    }
    navigate(`/oeuvre/${data.id}`)
  }

  if (loading) return <p className="muted">Chargement…</p>
  if (!user) {
    return (
      <section className="formulaire">
        <h1>Publier une œuvre</h1>
        <p className="muted">
          Connectez-vous avec un compte artiste pour publier.{' '}
          <Link to="/connexion" state={{ retour: '/publier' }}>Se connecter</Link>
        </p>
      </section>
    )
  }
  if (profil && profil.role !== 'artist') {
    return (
      <section className="formulaire">
        <h1>Publier une œuvre</h1>
        <p className="muted">Seuls les comptes artistes peuvent publier des œuvres.</p>
      </section>
    )
  }

  return (
    <section className="formulaire">
      <h1>Publier une œuvre</h1>
      <form onSubmit={soumettre}>
        <label>
          Image de l'œuvre
          <input type="file" accept="image/*" required onChange={(e) => setFichier(e.target.files[0] ?? null)} />
        </label>
        <label>
          Titre
          <input required value={form.titre} onChange={maj('titre')} />
        </label>
        <label>
          Légende courte <span className="aide">(affichée sous l'image, 60 caractères max)</span>
          <input maxLength={60} value={form.label} onChange={maj('label')} />
        </label>
        <label>
          Catégorie
          <select value={form.categorie} onChange={maj('categorie')}>
            <option value="">Choisir…</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>{c.name}</option>
            ))}
          </select>
        </label>
        <label>
          Prix en MRU <span className="aide">(laisser vide pour « Prix sur demande »)</span>
          <input type="number" min="0" step="1" value={form.prix} onChange={maj('prix')} />
        </label>
        <label>
          Dimensions
          <input value={form.dimensions} onChange={maj('dimensions')} placeholder="60 x 80 cm" />
        </label>
        <label>
          Description
          <textarea rows={5} value={form.description} onChange={maj('description')} />
        </label>
        {erreur && <p className="erreur">{erreur}</p>}
        <button className="btn" disabled={envoi}>{envoi ? 'Publication…' : 'Publier l’œuvre'}</button>
      </form>
    </section>
  )
}
