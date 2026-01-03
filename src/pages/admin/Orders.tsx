import { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { supabase, isSupabaseConfigured } from '../../lib/supabase';
import type { Order } from '../../components/dashboard/types';
import OrderCard from '../../components/dashboard/OrderCard';
import OrderModal from '../../components/dashboard/OrderModal';
import { OrderListSkeleton } from '../../components/dashboard/Skeleton';
import '../Dashboard.css';
import './Orders.css';
import './Skeleton.css';

export default function Orders() {
  const { user, loading: authLoading } = useAuth();
  const [orders, setOrders] = useState<Order[]>([]);
  const [dataLoading, setDataLoading] = useState(true);
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);

  useEffect(() => {
    if (authLoading) return;
    if (isSupabaseConfigured && user) {
      fetchOrders();
    } else {
      setDataLoading(false);
    }
  }, [user, authLoading]);

  const fetchOrders = async () => {
    if (!supabase) return;
    const { data } = await supabase.from('orders').select('*').order('created_at', { ascending: false });
    if (data) setOrders(data);
    setDataLoading(false);
  };

  const updateOrderStatus = async (id: string, status: string, notifyEmail?: boolean) => {
    if (!supabase) return;
    const order = orders.find(o => o.id === id);
    const wasCompleted = order?.status === 'completed';
    
    await supabase.from('orders').update({ status }).eq('id', id);
    
    if (status === 'completed' && !wasCompleted) {
      const { data: stats } = await supabase.from('site_stats').select('*').single();
      await supabase.from('site_stats').upsert({
        id: 'main',
        projects_completed: (stats?.projects_completed || 0) + 1,
        clients_served: (stats?.clients_served || 0) + 1
      });
      
      if (order?.coupon_code) {
        const { data: coupon } = await supabase
          .from('coupons')
          .select('used_count')
          .eq('code', order.coupon_code)
          .single();
        
        if (coupon) {
          await supabase
            .from('coupons')
            .update({ used_count: (coupon.used_count || 0) + 1 })
            .eq('code', order.coupon_code);
        }
      }
    }
    
    if (notifyEmail && order?.email) {
      const statusMessages: Record<string, string> = {
        pending_payment: 'Your order is awaiting payment. Please complete the payment to proceed.',
        pending_review: 'Your payment has been received and is under review.',
        in_progress: 'Great news! Work on your project has begun.',
        completed: 'Your project has been completed! Thank you for choosing our services.',
        cancelled: 'Your order has been cancelled. If you have any questions, please contact us.',
      };
      await fetch('/api/send-email', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: order.email,
          subject: `Order Update - ${status.replace('_', ' ')}`,
          body: statusMessages[status] || `Your order status has been updated to: ${status}`,
          orderId: id
        })
      });
    }
    
    fetchOrders();
    if (selectedOrder?.id === id) setSelectedOrder({ ...selectedOrder, status });
  };

  const loading = authLoading || dataLoading;

  return (
    <div className="dashboard-page">
      <div className="dashboard-header">
        <div>
          <h1>Orders</h1>
          <p>{orders.length} total orders</p>
        </div>
      </div>

      <div className="orders-section">
        {loading ? (
          <OrderListSkeleton />
        ) : orders.length === 0 ? (
          <div className="no-orders"><p>No orders yet.</p></div>
        ) : (
          <div className="orders-list">
            {orders.map(order => (
              <OrderCard key={order.id} order={order} onClick={() => setSelectedOrder(order)} />
            ))}
          </div>
        )}
      </div>

      {selectedOrder && (
        <OrderModal 
          order={selectedOrder} 
          onClose={() => setSelectedOrder(null)}
          onUpdateStatus={updateOrderStatus}
        />
      )}
    </div>
  );
}
