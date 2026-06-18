import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api';
import { useCart } from '../contexts/CartContext';
import './Checkout.css';

export default function Checkout() {
  const { cart, clearCart } = useCart();
  const navigate = useNavigate();
  const [form, setForm] = useState({ delivery_address: '', delivery_city: '', delivery_zip: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const total = cart.reduce((s, i) => s + Number(i.price) * i.quantity, 0);

  function change(e) { setForm(f => ({ ...f, [e.target.name]: e.target.value })); }

  async function handleOrder(e) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await api.post('/orders', form);
      navigate(`/orders/success/${res.data.orderId}`);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to place order');
    } finally {
      setLoading(false);
    }
  }

  if (cart.length === 0) {
    navigate('/cart');
    return null;
  }

  return (
    <div className="page">
      <div className="container">
        <div className="page-header"><h1>Checkout</h1></div>
        <div className="checkout-layout">
          {/* Delivery form */}
          <div>
            <div className="checkout-card">
              <h2>Delivery address</h2>
              {error && <div className="auth-error" style={{ marginBottom: '1rem' }}>{error}</div>}
              <form id="checkout-form" onSubmit={handleOrder}>
                <div className="form-group">
                  <label>Street address</label>
                  <input name="delivery_address" value={form.delivery_address} onChange={change}
                    placeholder="123 Main Street" required />
                </div>
                <div className="checkout-row">
                  <div className="form-group">
                    <label>City</label>
                    <input name="delivery_city" value={form.delivery_city} onChange={change}
                      placeholder="New York" required />
                  </div>
                  <div className="form-group">
                    <label>ZIP code</label>
                    <input name="delivery_zip" value={form.delivery_zip} onChange={change}
                      placeholder="10001" required />
                  </div>
                </div>
              </form>
            </div>
          </div>

          {/* Order review */}
          <div className="order-review">
            <div className="checkout-card">
              <h2>Order review</h2>
              <div className="review-items">
                {cart.map(item => (
                  <div key={item.id} className="review-item">
                    <img src={item.image_url || 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=100'} alt={item.name} />
                    <div className="review-item-info">
                      <span className="review-item-name">{item.name}</span>
                      <span className="review-item-qty">× {item.quantity}</span>
                    </div>
                    <span className="review-item-price">${(Number(item.price) * item.quantity).toFixed(2)}</span>
                  </div>
                ))}
              </div>
              <div className="summary-divider" />
              <div className="summary-total">
                <span>Total</span>
                <span>${total.toFixed(2)}</span>
              </div>
              <button form="checkout-form" type="submit" className="btn btn-primary checkout-btn" disabled={loading}>
                {loading ? 'Placing order...' : `Place order · $${total.toFixed(2)}`}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
