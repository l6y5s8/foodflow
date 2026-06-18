import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import api from '../api';
import './Orders.css';

const STATUS_CLASS = {
  pending: 'badge-pending',
  preparing: 'badge-preparing',
  'out for delivery': 'badge-out-for-delivery',
  delivered: 'badge-delivered',
};

const STATUS_STEPS = ['pending', 'preparing', 'out for delivery', 'delivered'];

export default function OrderDetail() {
  const { id } = useParams();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get(`/orders/${id}`).then(r => setOrder(r.data)).finally(() => setLoading(false));
  }, [id]);

  if (loading) return <div className="page"><div className="container empty-state"><p>Loading...</p></div></div>;
  if (!order) return <div className="page"><div className="container empty-state"><h3>Order not found</h3></div></div>;

  const stepIndex = STATUS_STEPS.indexOf(order.status);

  return (
    <div className="page">
      <div className="container">
        <div className="breadcrumb" style={{ marginBottom: '1.5rem', fontSize: '.85rem', color: 'var(--text-muted)' }}>
          <Link to="/orders" style={{ color: 'var(--brand)' }}>Orders</Link> › <span>#{order.id}</span>
        </div>

        <div className="order-detail-layout">
          <div>
            {/* Status tracker */}
            <div className="detail-card">
              <div className="detail-card-header">
                <h2>Order #{order.id}</h2>
                <span className={`badge ${STATUS_CLASS[order.status] || 'badge-pending'}`}>{order.status}</span>
              </div>
              <div className="status-track">
                {STATUS_STEPS.map((step, i) => (
                  <div key={step} className={`track-step ${i <= stepIndex ? 'done' : ''}`}>
                    <div className="track-dot" />
                    <span>{step}</span>
                    {i < STATUS_STEPS.length - 1 && <div className="track-line" />}
                  </div>
                ))}
              </div>
            </div>

            {/* Items */}
            <div className="detail-card">
              <h2>Items</h2>
              <div className="review-items" style={{ marginTop: '1rem' }}>
                {order.items?.map(item => (
                  <div key={item.id} className="review-item">
                    <img src={item.image_url || 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=100'} alt={item.name} />
                    <div className="review-item-info">
                      <span className="review-item-name">{item.name}</span>
                      <span className="review-item-qty">× {item.quantity}</span>
                    </div>
                    <span className="review-item-price">${(Number(item.unit_price) * item.quantity).toFixed(2)}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Summary sidebar */}
          <div>
            <div className="detail-card">
              <h2>Delivery details</h2>
              <div className="delivery-info">
                <div><strong>Restaurant</strong><p>{order.restaurant_name}</p></div>
                <div><strong>Address</strong><p>{order.delivery_address}, {order.delivery_city} {order.delivery_zip}</p></div>
                <div><strong>Placed on</strong><p>{new Date(order.created_at).toLocaleString()}</p></div>
              </div>
              <div className="summary-divider" style={{ margin: '1rem 0' }} />
              <div className="summary-total">
                <span>Total</span>
                <span>${Number(order.total_amount).toFixed(2)}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
