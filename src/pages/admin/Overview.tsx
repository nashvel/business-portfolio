import { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { supabase, isSupabaseConfigured } from '../../lib/supabase';
import type { Coupon } from '../../types';
import type { Order } from '../../components/dashboard/types';
import OverviewTab from '../../components/dashboard/OverviewTab';
import { StatsSkeleton } from '../../components/dashboard/Skeleton';
import '../Dashboard.css';
import './Overview.css';
import './Skeleton.css';

export default function Overview() {
  const { user, loading: authLoading } = useAuth();
  const [orders, setOrders] = useState<Order[]>([]);
  const [coupons, setCoupons] = useState<Coupon[]>([]);
  const [dataLoading, setDataLoading] = useState(true);

  useEffect(() => {
    if (authLoading) return;
    if (isSupabaseConfigured && user) {
      fetchData();
    } else {
      setDataLoading(false);
    }
  }, [user, authLoading]);

  const fetchData = async () => {
    if (!supabase) return;
    const [ordersRes, couponsRes] = await Promise.all([
      supabase.from('orders').select('*').order('created_at', { ascending: false }),
      supabase.from('coupons').select('*').order('created_at', { ascending: false })
    ]);
    if (ordersRes.data) setOrders(ordersRes.data);
    if (couponsRes.data) setCoupons(couponsRes.data);
    setDataLoading(false);
  };

  const loading = authLoading || dataLoading;

  return (
    <div className="dashboard-page">
      <div className="dashboard-header">
        <div>
          <h1>Overview</h1>
          <p>Welcome back, {user?.user_metadata?.full_name || 'Nacht'}</p>
        </div>
      </div>
      {loading ? <StatsSkeleton /> : <OverviewTab orders={orders} coupons={coupons} />}
    </div>
  );
}
