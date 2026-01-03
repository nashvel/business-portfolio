import { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { supabase, isSupabaseConfigured } from '../../lib/supabase';
import type { Coupon } from '../../types';
import type { CouponForm } from '../../components/dashboard/types';
import CouponsTab from '../../components/dashboard/CouponsTab';
import { CouponsSkeleton } from '../../components/dashboard/Skeleton';
import '../Dashboard.css';
import './Coupons.css';
import './Skeleton.css';

export default function Coupons() {
  const { user, loading: authLoading } = useAuth();
  const [coupons, setCoupons] = useState<Coupon[]>([]);
  const [dataLoading, setDataLoading] = useState(true);

  useEffect(() => {
    if (authLoading) return;
    if (isSupabaseConfigured && user) {
      fetchCoupons();
    } else {
      setDataLoading(false);
    }
  }, [user, authLoading]);

  const fetchCoupons = async () => {
    if (!supabase) return;
    const { data } = await supabase.from('coupons').select('*').order('created_at', { ascending: false });
    if (data) setCoupons(data);
    setDataLoading(false);
  };

  const handleCreateCoupon = async (form: CouponForm) => {
    if (!supabase) return;
    await supabase.from('coupons').insert({
      code: form.code.toUpperCase(),
      discount_type: form.discount_type,
      discount_value: form.discount_value,
      min_order_amount: form.min_order_amount,
      max_uses: form.max_uses ? parseInt(form.max_uses) : null,
      valid_until: form.valid_until || null,
      is_active: true
    });
    fetchCoupons();
  };

  const toggleCouponStatus = async (id: string, isActive: boolean) => {
    if (!supabase) return;
    await supabase.from('coupons').update({ is_active: !isActive }).eq('id', id);
    fetchCoupons();
  };

  const deleteCoupon = async (id: string) => {
    if (!supabase) return;
    await supabase.from('coupons').delete().eq('id', id);
    fetchCoupons();
  };

  const loading = authLoading || dataLoading;

  return (
    <div className="dashboard-page">
      <div className="dashboard-header">
        <div>
          <h1>Coupons</h1>
          <p>{loading ? '...' : `${coupons.filter(c => c.is_active).length} active coupons`}</p>
        </div>
      </div>

      {loading ? (
        <CouponsSkeleton />
      ) : (
        <CouponsTab 
          coupons={coupons} 
          onCreateCoupon={handleCreateCoupon}
          onToggleStatus={toggleCouponStatus}
          onDelete={deleteCoupon}
        />
      )}
    </div>
  );
}
