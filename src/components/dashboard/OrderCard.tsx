import { Smartphone, Monitor, Globe } from 'lucide-react';
import type { Order } from './types';

interface Props {
  order: Order;
  onClick: () => void;
}

const parseDevice = (ua: string) => {
  if (!ua) return <span>Unknown</span>;
  const mobile = /Mobile|Android|iPhone|iPad/.test(ua);
  const browser = ua.match(/(Chrome|Firefox|Safari|Edge|Opera)/)?.[1] || 'Browser';
  const os = ua.match(/(Windows|Mac|Linux|Android|iPhone)/)?.[1] || '';
  return (
    <span className="device-info-item">
      {mobile ? <Smartphone size={14} /> : <Monitor size={14} />}
      {os} • {browser}
    </span>
  );
};

const formatDate = (date: string) => new Date(date).toLocaleDateString('en-US', { 
  year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' 
});

export const getStatusBadge = (status: string) => {
  const statusMap: Record<string, string> = {
    pending_payment: 'Pending Payment',
    pending_review: 'Pending Review',
    in_progress: 'In Progress',
    completed: 'Completed',
    cancelled: 'Cancelled',
  };
  return <span className="status-badge">{statusMap[status] || status}</span>;
};

export default function OrderCard({ order, onClick }: Props) {
  return (
    <div className="order-card clickable" onClick={onClick}>
      <div className="order-header">
        <h3>{order.plan_name} Plan</h3>
        {getStatusBadge(order.status)}
      </div>
      <p className="order-email">{order.email}</p>
      <p className="order-requirements">{order.requirements || 'No requirements specified'}</p>
      <div className="order-device-info">
        {parseDevice(order.user_agent)}
        {order.ip_address && (
          <span className="device-info-item">
            <Globe size={14} />
            {order.ip_address}
          </span>
        )}
      </div>
      <div className="order-meta">
        <span className="order-price">₱{order.final_price?.toLocaleString() || '0'}</span>
        <span className="order-date">{formatDate(order.created_at)}</span>
      </div>
    </div>
  );
}
