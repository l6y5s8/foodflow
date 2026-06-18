import { Link, useParams } from 'react-router-dom';
import './OrderSuccess.css';

export default function OrderSuccess() {
  const { id } = useParams();

  return (
    <div className="page">
      <div className="container">
        <div className="success-card">
          <div className="success-icon">🎉</div>
          <h1>Order placed!</h1>
          <p>Your order <strong>#{id}</strong> has been confirmed and is being prepared.</p>
          <p className="success-sub">You'll receive your food in approximately 30–45 minutes.</p>
          <div className="success-actions">
            <Link to={`/orders/${id}`} className="btn btn-primary">View order details</Link>
            <Link to="/menu" className="btn btn-outline">Order more food</Link>
          </div>
        </div>
      </div>
    </div>
  );
}
