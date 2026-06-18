import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import api from '../api';
import { useAuth } from '../contexts/AuthContext';
import { useCart } from '../contexts/CartContext';
import './ProductDetail.css';

export default function ProductDetail() {
  const { id } = useParams();
  const [item, setItem] = useState(null);
  const [qty, setQty] = useState(1);
  const [loading, setLoading] = useState(true);
  const [adding, setAdding] = useState(false);
  const { user } = useAuth();
  const { addToCart } = useCart();
  const navigate = useNavigate();

  useEffect(() => {
    api.get(`/menu/${id}`).then(r => setItem(r.data)).finally(() => setLoading(false));
  }, [id]);

  async function handleAdd() {
    if (!user) { navigate('/login'); return; }
    setAdding(true);
    try { await addToCart(item.id, qty); navigate('/cart'); }
    catch { alert('Could not add to cart'); }
    finally { setAdding(false); }
  }

  if (loading) return <div className="page"><div className="container empty-state"><p>Loading...</p></div></div>;
  if (!item) return <div className="page"><div className="container empty-state"><h3>Item not found</h3></div></div>;

  return (
    <div className="page">
      <div className="container">
        <div className="breadcrumb">
          <Link to="/menu">Menu</Link> › <span>{item.name}</span>
        </div>
        <div className="product-detail">
          <div className="product-img-wrap">
            <img src={item.image_url || 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=800'} alt={item.name} />
          </div>
          <div className="product-info">
            <span className="product-category">{item.category}</span>
            <h1>{item.name}</h1>
            {item.restaurant_name && (
              <Link to={`/restaurants/${item.restaurant_id}`} className="product-restaurant">
                📍 {item.restaurant_name} · {item.cuisine_type}
              </Link>
            )}
            <p className="product-description">{item.description}</p>
            <div className="product-price">${Number(item.price).toFixed(2)}</div>
            <div className="product-stock">
              {item.stock > 10 ? '✓ In stock' : item.stock > 0 ? `⚠️ Only ${item.stock} left` : '✗ Out of stock'}
            </div>

            <div className="qty-row">
              <label>Quantity</label>
              <div className="qty-control">
                <button onClick={() => setQty(q => Math.max(1, q - 1))}>−</button>
                <span>{qty}</span>
                <button onClick={() => setQty(q => Math.min(item.stock, q + 1))}>+</button>
              </div>
            </div>

            <div className="product-actions">
              <button className="btn btn-primary" onClick={handleAdd} disabled={adding || item.stock === 0}>
                {adding ? 'Adding...' : 'Add to cart'}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
