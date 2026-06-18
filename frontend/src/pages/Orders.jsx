import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../api';
import './Orders.css';

const STATUS_CLASS = {
  pending: 'badge-pending',
  preparing: 'badge-preparing',
  'out for delivery': 'badge-out-for-delivery',
  delivered: 'badge-delivered',
};

export default function Orders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/orders').then(r => setOrders(r.data)).finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="page"><div className="container empty-state"><p>Loading...</p></div></div>;

  return (
    <div className="page">
      <div className="container">
        <div className="page-header"><h1>Order history</h1></div>

        {orders.length === 0 ? (
          <div className="empty-state">
            <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>📦</div>
            <h3>No orders yet</h3>
            <p>Your past orders will appear here</p>
            <Link to="/menu" className="btn btn-primary">Browse menu</Link>
          </div>
        ) : (
          <div className="orders-list">
            {orders.map(order => (
              <Link to={`/orders/${order.id}`} key={order.id} className="order-card">
                <div className="order-card-header">
                  <div>
                    <span className="order-number">Order #{order.id}</span>
                    <span className="order-restaurant">{order.restaurant_name}</span>
                  </div>
                  <span className={`badge ${STATUS_CLASS[order.status] || 'badge-pending'}`}>
                    {order.status}
                  </span>
                </div>
                <div className="order-card-footer">
                  <span className="order-date">
                    {new Date(order.created_at).toLocaleDateString('en-US', {
                      month: 'short', day: 'numeric', year: 'numeric', hour: '2-digit', minute: '2-digit'
                    })}
                  </span>
                  <span className="order-total">${Number(order.total_amount).toFixed(2)}</span>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
