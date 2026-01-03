import { Link } from 'react-router-dom';
import './OrderSuccess.css';

export default function OrderSuccess() {
  return (
    <div className="success-page">
      <div className="success-card">
        <div className="success-icon">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/>
            <polyline points="22 4 12 14.01 9 11.01"/>
          </svg>
        </div>
        <h1>Order Submitted!</h1>
        <p>Thank you for your order. I'll review your project details and get back to you via email within 24 hours.</p>
        <p className="note">Please check your email for updates on your order status.</p>
        <Link to="/" className="home-btn">Back to Home</Link>
      </div>
    </div>
  );
}
