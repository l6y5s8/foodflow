import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import api from '../api';
import MenuItemCard from '../components/MenuItemCard';
import './RestaurantDetail.css';

export default function RestaurantDetail() {
  const { id } = useParams();
  const [restaurant, setRestaurant] = useState(null);
  const [menu, setMenu] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([api.get(`/restaurants/${id}`), api.get(`/restaurants/${id}/menu`)])
      .then(([r, m]) => { setRestaurant(r.data); setMenu(m.data); })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <div className="page"><div className="container empty-state"><p>Loading...</p></div></div>;
  if (!restaurant) return <div className="page"><div className="container empty-state"><h3>Restaurant not found</h3></div></div>;

  const categories = [...new Set(menu.map(i => i.category))];

  return (
    <div className="page">
      <div className="restaurant-hero" style={{ backgroundImage: `url(${restaurant.image_url})` }}>
        <div className="restaurant-hero-overlay" />
        <div className="container restaurant-hero-content">
          <span className="cuisine-tag">{restaurant.cuisine_type}</span>
          <h1>{restaurant.name}</h1>
          <p>{restaurant.description}</p>
        </div>
      </div>

      <div className="container" style={{ marginTop: '2rem' }}>
        {menu.length === 0 ? (
          <div className="empty-state"><p>No menu items available</p></div>
        ) : (
          categories.map(cat => (
            <div key={cat} className="menu-category">
              <h2 className="category-title">{cat}</h2>
              <div className="grid-3">
                {menu.filter(i => i.category === cat).map(item => (
                  <MenuItemCard key={item.id} item={item} />
                ))}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
