import { Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useCart } from '../contexts/CartContext';
import { useState } from 'react';
import './MenuItemCard.css';

export default function MenuItemCard({ item }) {
  const { user } = useAuth();
  const { addToCart } = useCart();
  const [adding, setAdding] = useState(false);

  async function handleAdd(e) {
    e.preventDefault();
    if (!user) { window.location.href = '/login'; return; }
    setAdding(true);
    try { await addToCart(item.id); }
    catch { alert('Could not add to cart'); }
    finally { setAdding(false); }
  }

  return (
    <Link to={`/menu/${item.id}`} className="menu-item-card">
      <div className="menu-item-img">
        <img src={item.image_url || 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=600'} alt={item.name} loading="lazy" />
        <span className="category-label">{item.category}</span>
      </div>
      <div className="menu-item-body">
        <div className="menu-item-info">
          <h3>{item.name}</h3>
          {item.restaurant_name && <p className="restaurant-ref">{item.restaurant_name}</p>}
          <p className="item-description">{item.description}</p>
        </div>
        <div className="menu-item-footer">
          <span className="item-price">${Number(item.price).toFixed(2)}</span>
          <button className="btn btn-primary btn-add" onClick={handleAdd} disabled={adding}>
            {adding ? '...' : '+'}
          </button>
        </div>
      </div>
    </Link>
  );
}
