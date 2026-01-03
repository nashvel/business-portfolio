import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { supabase, isSupabaseConfigured } from '../lib/supabase';
import './Payment.css';

interface OrderData {
  id: string;
  plan_name: string;
  price: number;
  requirements: string;
  contract_signed: boolean;
}

export default function Payment() {
  const { orderId } = useParams<{ orderId: string }>();
  const navigate = useNavigate();
  
  const [order, setOrder] = useState<OrderData | null>(null);
  const [cardNumber, setCardNumber] = useState('');
  const [expiry, setExpiry] = useState('');
  const [cvv, setCvv] = useState('');
  const [name, setName] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (isSupabaseConfigured && orderId) {
      fetchOrder();
    } else if (orderId?.startsWith('demo-')) {
      const demoOrder = localStorage.getItem('demoOrder');
      if (demoOrder) setOrder(JSON.parse(demoOrder));
    }
  }, [orderId]);

  const fetchOrder = async () => {
    if (!supabase) return;
    const { data } = await supabase
      .from('orders')
      .select('*')
      .eq('id', orderId)
      .single();
    
    if (data) setOrder(data);
  };

  const formatCardNumber = (value: string) => {
    const v = value.replace(/\s+/g, '').replace(/[^0-9]/gi, '');
    const matches = v.match(/\d{4,16}/g);
    const match = (matches && matches[0]) || '';
    const parts = [];
    for (let i = 0, len = match.length; i < len; i += 4) {
      parts.push(match.substring(i, i + 4));
    }
    return parts.length ? parts.join(' ') : value;
  };

  const formatExpiry = (value: string) => {
    const v = value.replace(/\s+/g, '').replace(/[^0-9]/gi, '');
    if (v.length >= 2) {
      return v.substring(0, 2) + '/' + v.substring(2, 4);
    }
    return v;
  };

  const handlePayment = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!cardNumber || !expiry || !cvv || !name) {
      setError('Please fill in all payment details');
      return;
    }

    setLoading(true);
    setError('');

    // Simulate payment processing
    await new Promise(resolve => setTimeout(resolve, 2000));

    if (isSupabaseConfigured && supabase) {
      await supabase
        .from('orders')
        .update({
          status: 'paid',
          payment_status: 'paid',
          payment_id: 'pay_' + Date.now(),
        })
        .eq('id', orderId);
    } else {
      const demoOrder = JSON.parse(localStorage.getItem('demoOrder') || '{}');
      demoOrder.status = 'paid';
      demoOrder.payment_status = 'paid';
      localStorage.setItem('demoOrder', JSON.stringify(demoOrder));
    }

    navigate('/dashboard?success=true');
  };

  if (!order) {
    return <div className="payment-page"><p>Loading order...</p></div>;
  }

  if (!order.contract_signed) {
    return (
      <div className="payment-page">
        <div className="payment-error">
          <h2>Contract Required</h2>
          <p>Please sign the contract before proceeding to payment.</p>
          <button onClick={() => navigate(`/contract/${orderId}`)}>
            Go to Contract
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="payment-page">
      <div className="payment-container">
        <div className="payment-summary">
          <h2>Order Summary</h2>
          <div className="summary-card">
            <h3>{order.plan_name} Plan</h3>
            <div className="summary-row">
              <span>Subtotal</span>
              <span>${order.price?.toLocaleString()}</span>
            </div>
            <div className="summary-row">
              <span>Processing Fee</span>
              <span>$0</span>
            </div>
            <div className="summary-row total">
              <span>Total</span>
              <span>${order.price?.toLocaleString()}</span>
            </div>
          </div>

          <div className="secure-badge">
            <span className="lock-icon">🔒</span>
            <span>Secure Payment</span>
          </div>
        </div>

        <form className="payment-form" onSubmit={handlePayment}>
          <h2>Payment Details</h2>
          
          <div className="form-group">
            <label htmlFor="name">Cardholder Name</label>
            <input
              type="text"
              id="name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="John Doe"
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="cardNumber">Card Number</label>
            <input
              type="text"
              id="cardNumber"
              value={cardNumber}
              onChange={(e) => setCardNumber(formatCardNumber(e.target.value))}
              placeholder="1234 5678 9012 3456"
              maxLength={19}
              required
            />
          </div>

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="expiry">Expiry Date</label>
              <input
                type="text"
                id="expiry"
                value={expiry}
                onChange={(e) => setExpiry(formatExpiry(e.target.value))}
                placeholder="MM/YY"
                maxLength={5}
                required
              />
            </div>
            <div className="form-group">
              <label htmlFor="cvv">CVV</label>
              <input
                type="text"
                id="cvv"
                value={cvv}
                onChange={(e) => setCvv(e.target.value.replace(/\D/g, '').slice(0, 4))}
                placeholder="123"
                maxLength={4}
                required
              />
            </div>
          </div>

          {error && <p className="error-message">{error}</p>}

          <button type="submit" className="pay-btn" disabled={loading}>
            {loading ? 'Processing...' : `Pay $${order.price?.toLocaleString()}`}
          </button>

          <p className="payment-note">
            By completing this payment, you agree to our terms of service.
            Your card will be charged immediately.
          </p>
        </form>
      </div>
    </div>
  );
}
