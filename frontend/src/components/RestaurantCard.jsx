import { Link } from 'react-router-dom';
import './RestaurantCard.css';

export default function RestaurantCard({ restaurant }) {
  return (
    <Link to={`/restaurants/${restaurant.id}`} className="restaurant-card">
      <div className="restaurant-card-img">
        <img src={restaurant.image_url || 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=600'} alt={restaurant.name} loading="lazy" />
        <span className="cuisine-badge">{restaurant.cuisine_type}</span>
      </div>
      <div className="restaurant-card-body">
        <h3>{restaurant.name}</h3>
        <p>{restaurant.description}</p>
        <div className="restaurant-meta">
          <span className="rating">⭐ 4.{Math.floor(Math.random() * 3) + 5}</span>
          <span className="delivery-time">25–35 min</span>
        </div>
      </div>
    </Link>
  );
}
