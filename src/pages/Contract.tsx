import { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { supabase, isSupabaseConfigured } from '../lib/supabase';
import './Contract.css';

interface OrderData {
  id: string;
  plan_name: string;
  price: number;
  requirements: string;
}

export default function Contract() {
  const { orderId } = useParams<{ orderId: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  
  const [order, setOrder] = useState<OrderData | null>(null);
  const [agreed, setAgreed] = useState(false);
  const [signature, setSignature] = useState('');
  const [isDrawing, setIsDrawing] = useState(false);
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

  const startDrawing = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    
    setIsDrawing(true);
    const ctx = canvas.getContext('2d');
    if (ctx) {
      const rect = canvas.getBoundingClientRect();
      ctx.beginPath();
      ctx.moveTo(e.clientX - rect.left, e.clientY - rect.top);
    }
  };

  const draw = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!isDrawing) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    
    const ctx = canvas.getContext('2d');
    if (ctx) {
      const rect = canvas.getBoundingClientRect();
      ctx.lineTo(e.clientX - rect.left, e.clientY - rect.top);
      ctx.strokeStyle = '#1a1a2e';
      ctx.lineWidth = 2;
      ctx.lineCap = 'round';
      ctx.stroke();
    }
  };

  const stopDrawing = () => {
    setIsDrawing(false);
    const canvas = canvasRef.current;
    if (canvas) {
      setSignature(canvas.toDataURL());
    }
  };

  const clearSignature = () => {
    const canvas = canvasRef.current;
    if (canvas) {
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
      }
    }
    setSignature('');
  };

  const handleSign = async () => {
    if (!agreed) {
      setError('Please agree to the terms and conditions');
      return;
    }
    if (!signature) {
      setError('Please provide your signature');
      return;
    }

    setLoading(true);
    setError('');

    if (isSupabaseConfigured && supabase) {
      // Save contract
      await supabase.from('contracts').insert({
        order_id: orderId,
        client_name: user?.user_metadata?.full_name || user?.email,
        client_email: user?.email,
        service_description: order?.requirements,
        price: order?.price,
        terms: getContractTerms(),
        signature,
        signed_at: new Date().toISOString(),
      });

      // Update order status
      await supabase
        .from('orders')
        .update({
          status: 'pending_payment',
          contract_signed: true,
          contract_signed_at: new Date().toISOString(),
        })
        .eq('id', orderId);
    } else {
      // Demo mode
      const demoOrder = JSON.parse(localStorage.getItem('demoOrder') || '{}');
      demoOrder.status = 'pending_payment';
      demoOrder.contract_signed = true;
      localStorage.setItem('demoOrder', JSON.stringify(demoOrder));
    }

    navigate(`/payment/${orderId}`);
  };

  const getContractTerms = () => `
SERVICE AGREEMENT

This Service Agreement ("Agreement") is entered into between the Service Provider and the Client.

1. SERVICES
The Service Provider agrees to deliver the ${order?.plan_name} package as described in the project requirements.

2. PAYMENT
Total Amount: $${order?.price?.toLocaleString()}
Payment is due before work begins. No refunds after development starts.

3. TIMELINE
Work will commence within 48 hours of payment confirmation.

4. REVISIONS
Revisions are included as per the selected plan. Additional revisions may incur extra charges.

5. INTELLECTUAL PROPERTY
Upon full payment, all deliverables become the property of the Client.

6. CONFIDENTIALITY
Both parties agree to keep project details confidential.

7. LIMITATION OF LIABILITY
The Service Provider's liability is limited to the amount paid for services.
`;

  if (!order) {
    return <div className="contract-page"><p>Loading order...</p></div>;
  }

  return (
    <div className="contract-page">
      <div className="contract-container">
        <div className="contract-header">
          <h1>Service Agreement</h1>
          <p>Please review and sign the contract to proceed with payment</p>
        </div>

        <div className="contract-document">
          <div className="contract-parties">
            <div className="party">
              <h4>Service Provider</h4>
              <p>Your Name / Company</p>
            </div>
            <div className="party">
              <h4>Client</h4>
              <p>{user?.user_metadata?.full_name || user?.email || 'Demo User'}</p>
            </div>
          </div>

          <div className="contract-details">
            <h3>Project Details</h3>
            <div className="detail-item">
              <span>Service Package:</span>
              <strong>{order.plan_name}</strong>
            </div>
            <div className="detail-item">
              <span>Total Amount:</span>
              <strong>${order.price?.toLocaleString()}</strong>
            </div>
          </div>

          <div className="contract-terms">
            <h3>Terms & Conditions</h3>
            <pre>{getContractTerms()}</pre>
          </div>

          <div className="contract-requirements">
            <h3>Project Requirements</h3>
            <p>{order.requirements}</p>
          </div>
        </div>

        <div className="signature-section">
          <h3>Your Signature</h3>
          <p>Draw your signature below to sign this agreement</p>
          
          <div className="signature-pad">
            <canvas
              ref={canvasRef}
              width={400}
              height={150}
              onMouseDown={startDrawing}
              onMouseMove={draw}
              onMouseUp={stopDrawing}
              onMouseLeave={stopDrawing}
            />
            <button type="button" className="clear-btn" onClick={clearSignature}>
              Clear
            </button>
          </div>

          <label className="agreement-checkbox">
            <input
              type="checkbox"
              checked={agreed}
              onChange={(e) => setAgreed(e.target.checked)}
            />
            <span>I have read and agree to the terms and conditions above</span>
          </label>

          {error && <p className="error-message">{error}</p>}

          <button
            className="sign-btn"
            onClick={handleSign}
            disabled={loading || !agreed || !signature}
          >
            {loading ? 'Processing...' : 'Sign & Continue to Payment'}
          </button>
        </div>
      </div>
    </div>
  );
}
