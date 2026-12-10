import { Link } from 'react-router-dom'
import { Heart } from 'lucide-react'
import { formatPrix } from '../lib/format'

export default function ArtworkCard({ oeuvre }) {
  return (
    <Link to={`/oeuvre/${oeuvre.id}`} className="card">
      <div className="card-image">
        <img src={oeuvre.image_url} alt={oeuvre.title} loading="lazy" />
      </div>
      <div className="card-body">
        <h3 className="card-title">{oeuvre.title}</h3>
        {oeuvre.label && <p className="card-label">{oeuvre.label}</p>}
        <p className="card-artist">{oeuvre.artist_name}</p>
        <div className="card-bottom">
          <span className="card-price">
            {oeuvre.is_sold ? 'Vendue' : formatPrix(oeuvre.price_mru)}
          </span>
          <span className="card-likes" title="J'aime">
            <Heart size={16} strokeWidth={1.5} />
            {oeuvre.like_count}
          </span>
        </div>
      </div>
    </Link>
  )
}
