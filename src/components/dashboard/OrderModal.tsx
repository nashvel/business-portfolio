import { useState, useEffect } from 'react';
import { Drawer } from 'vaul';
import type { Order } from './types';
import { getStatusBadge } from './OrderCard';

interface Props {
  order: Order;
  onClose: () => void;
  onUpdateStatus: (id: string, status: string, notifyEmail?: boolean) => void;
}

const formatDate = (date: string) => new Date(date).toLocaleDateString('en-US', { 
  year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' 
});

function OrderContent({ order, onUpdateStatus, notifyEmail, setNotifyEmail, onCompose }: {
  order: Order;
  onUpdateStatus: (id: string, status: string, notifyEmail?: boolean) => void;
  notifyEmail: boolean;
  setNotifyEmail: (v: boolean) => void;
  onCompose: () => void;
}) {
  const handleStatusUpdate = (status: string) => {
    onUpdateStatus(order.id, status, notifyEmail);
    if (notifyEmail) setNotifyEmail(false);
  };

  return (
    <>
      <h2>Order Details</h2>
      <div className="order-detail-grid">
        <div className="detail-item">
          <label>Plan</label>
          <span>{order.plan_name}</span>
        </div>
        <div className="detail-item">
          <label>Status</label>
          {getStatusBadge(order.status)}
        </div>
        <div className="detail-item">
          <label>Email</label>
          <span>{order.email}</span>
        </div>
        <div className="detail-item">
          <label>Payment Method</label>
          <span>{order.payment_method || 'N/A'}</span>
        </div>
        <div className="detail-item">
          <label>Original Price</label>
          <span>₱{order.original_price?.toLocaleString()}</span>
        </div>
        <div className="detail-item">
          <label>Discount</label>
          <span>-₱{order.discount_amount?.toLocaleString() || '0'}</span>
        </div>
        <div className="detail-item">
          <label>Final Price</label>
          <span className="final-price">₱{order.final_price?.toLocaleString()}</span>
        </div>
        <div className="detail-item">
          <label>Coupon</label>
          <span>{order.coupon_code || 'None'}</span>
        </div>
        <div className="detail-item">
          <label>App Type</label>
          <span>{order.app_type || 'N/A'}</span>
        </div>
        <div className="detail-item">
          <label>Tech Stack</label>
          <span>{order.tech_stack || 'N/A'}</span>
        </div>
        <div className="detail-item full">
          <label>Requirements</label>
          <p>{order.requirements || 'No requirements specified'}</p>
        </div>
        <div className="detail-item full">
          <label>Features</label>
          <p>{order.features?.join(', ') || 'None'}</p>
        </div>
        {order.receipt_url && (
          <div className="detail-item full">
            <label>Receipt</label>
            <div className="receipt-image-container">
              <img src={order.receipt_url} alt="Payment Receipt" className="receipt-image" onClick={() => window.open(order.receipt_url!, '_blank')} />
            </div>
          </div>
        )}
        <div className="detail-item">
          <label>IP Address</label>
          <span>{order.ip_address || 'N/A'}</span>
        </div>
        <div className="detail-item full">
          <label>User Agent</label>
          <span className="user-agent">{order.user_agent || 'N/A'}</span>
        </div>
        <div className="detail-item">
          <label>Date</label>
          <span>{formatDate(order.created_at)}</span>
        </div>
      </div>

      <div className="compose-section">
        <button className="compose-btn" onClick={onCompose}>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="18" height="18">
            <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/>
            <polyline points="22,6 12,13 2,6"/>
          </svg>
          Compose Email
        </button>
      </div>

      <div className="status-actions">
        <label>Update Status:</label>
        <div className="notify-checkbox">
          <input 
            type="checkbox" 
            id="notifyEmail" 
            checked={notifyEmail} 
            onChange={e => setNotifyEmail(e.target.checked)} 
          />
          <label htmlFor="notifyEmail">Notify customer via email</label>
        </div>
        <div className="status-buttons">
          {['pending_payment', 'pending_review', 'in_progress', 'completed', 'cancelled'].map(status => (
            <button 
              key={status} 
              className={order.status === status ? 'active' : ''}
              onClick={() => handleStatusUpdate(status)}
            >
              {status.replace('_', ' ')}
            </button>
          ))}
        </div>
      </div>
    </>
  );
}

function ComposeModal({ email, onClose, onSend }: { email: string; onClose: () => void; onSend: (subject: string, body: string) => void }) {
  const [subject, setSubject] = useState('');
  const [body, setBody] = useState('');
  const [sending, setSending] = useState(false);

  const handleSend = async () => {
    if (!subject.trim() || !body.trim()) return;
    setSending(true);
    await onSend(subject, body);
    setSending(false);
  };

  return (
    <div className="compose-modal-overlay" onClick={onClose}>
      <div className="compose-modal" onClick={e => e.stopPropagation()}>
        <h3>Compose Email</h3>
        <div className="compose-field">
          <label>To</label>
          <input type="text" value={email} disabled />
        </div>
        <div className="compose-field">
          <label>Subject</label>
          <input type="text" value={subject} onChange={e => setSubject(e.target.value)} placeholder="Enter subject..." />
        </div>
        <div className="compose-field">
          <label>Message</label>
          <textarea value={body} onChange={e => setBody(e.target.value)} placeholder="Write your message..." rows={8} />
        </div>
        <div className="compose-actions">
          <button onClick={onClose}>Cancel</button>
          <button className="send-btn" onClick={handleSend} disabled={sending || !subject.trim() || !body.trim()}>
            {sending ? 'Sending...' : 'Send Email'}
          </button>
        </div>
      </div>
    </div>
  );
}

export default function OrderModal({ order, onClose, onUpdateStatus }: Props) {
  const [notifyEmail, setNotifyEmail] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const [showCompose, setShowCompose] = useState(false);

  useEffect(() => {
    const check = () => setIsMobile(window.innerWidth <= 768);
    check();
    window.addEventListener('resize', check);
    return () => window.removeEventListener('resize', check);
  }, []);

  const handleSendEmail = async (subject: string, body: string) => {
    try {
      await fetch('/api/send-email', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: order.email, subject, body, orderId: order.id })
      });
      setShowCompose(false);
    } catch (error) {
      console.error('Failed to send email:', error);
    }
  };

  if (showCompose) {
    return <ComposeModal email={order.email} onClose={() => setShowCompose(false)} onSend={handleSendEmail} />;
  }

  if (isMobile) {
    return (
      <Drawer.Root open onOpenChange={(open) => !open && onClose()}>
        <Drawer.Portal>
          <Drawer.Overlay className="drawer-overlay" />
          <Drawer.Content className="drawer-content">
            <div className="drawer-handle" />
            <div className="drawer-body">
              <OrderContent 
                order={order} 
                onUpdateStatus={onUpdateStatus}
                notifyEmail={notifyEmail}
                setNotifyEmail={setNotifyEmail}
                onCompose={() => setShowCompose(true)}
              />
            </div>
          </Drawer.Content>
        </Drawer.Portal>
      </Drawer.Root>
    );
  }

  return (
    <div className="order-modal-overlay" onClick={onClose}>
      <div className="order-modal" onClick={e => e.stopPropagation()}>
        <button className="modal-close" onClick={onClose}>×</button>
        <OrderContent 
          order={order} 
          onUpdateStatus={onUpdateStatus}
          notifyEmail={notifyEmail}
          setNotifyEmail={setNotifyEmail}
          onCompose={() => setShowCompose(true)}
        />
      </div>
    </div>
  );
}
