import { useMemo } from 'react';
import { DollarSign, Clock, Loader, CheckCircle } from 'lucide-react';
import type { Order } from './types';
import type { Coupon } from '../../types';
import AreaChart from './AreaChart';
import GlassIcon from '../GlassIcon';

interface OverviewTabProps {
  orders: Order[];
  coupons: Coupon[];
}

export default function OverviewTab({ orders, coupons }: OverviewTabProps) {
  const stats = useMemo(() => {
    const totalRevenue = orders.filter(o => o.status !== 'cancelled').reduce((sum, o) => sum + (o.final_price || 0), 0);
    const pendingOrders = orders.filter(o => o.status === 'pending_payment' || o.status === 'pending_review').length;
    const completedOrders = orders.filter(o => o.status === 'completed').length;
    const inProgressOrders = orders.filter(o => o.status === 'in_progress').length;
    
    return { totalRevenue, pendingOrders, completedOrders, inProgressOrders };
  }, [orders]);

  const chartData = useMemo(() => {
    const last7Days = Array.from({ length: 7 }, (_, i) => {
      const date = new Date();
      date.setDate(date.getDate() - (6 - i));
      return date;
    });
    
    return last7Days.map(date => {
      const dayOrders = orders.filter(o => {
        const orderDate = new Date(o.created_at);
        return orderDate.toDateString() === date.toDateString();
      });
      const dayRevenue = orders
        .filter(o => {
          const orderDate = new Date(o.created_at);
          return orderDate.toDateString() === date.toDateString() && o.status !== 'cancelled';
        })
        .reduce((sum, o) => sum + (o.final_price || 0), 0);
      
      return {
        label: date.toLocaleDateString('en-US', { weekday: 'short' }),
        orders: dayOrders.length,
        revenue: dayRevenue
      };
    });
  }, [orders]);

  const recentOrders = orders.slice(0, 5);

  return (
    <div className="overview-tab">
      <div className="overview-stats">
        <div className="overview-stat-card">
          <GlassIcon icon={<DollarSign size={20} />} color="linear-gradient(#1a1a2e, #2d2d4a)" />
          <div className="overview-stat-content">
            <span className="overview-stat-label">Total Revenue</span>
            <span className="overview-stat-value">₱{stats.totalRevenue.toLocaleString()}</span>
          </div>
        </div>
        <div className="overview-stat-card">
          <GlassIcon icon={<Clock size={20} />} color="linear-gradient(#1a1a2e, #2d2d4a)" />
          <div className="overview-stat-content">
            <span className="overview-stat-label">Pending</span>
            <span className="overview-stat-value">{stats.pendingOrders}</span>
          </div>
        </div>
        <div className="overview-stat-card">
          <GlassIcon icon={<Loader size={20} />} color="linear-gradient(#1a1a2e, #2d2d4a)" />
          <div className="overview-stat-content">
            <span className="overview-stat-label">In Progress</span>
            <span className="overview-stat-value">{stats.inProgressOrders}</span>
          </div>
        </div>
        <div className="overview-stat-card">
          <GlassIcon icon={<CheckCircle size={20} />} color="linear-gradient(#1a1a2e, #2d2d4a)" />
          <div className="overview-stat-content">
            <span className="overview-stat-label">Completed</span>
            <span className="overview-stat-value">{stats.completedOrders}</span>
          </div>
        </div>
      </div>

      <div className="chart-card full-width">
        <h3>Orders & Revenue (Last 7 Days)</h3>
        <AreaChart data={chartData} height={220} />
      </div>

      <div className="overview-sections">
        <div className="overview-section">
          <h3>Recent Orders</h3>
          {recentOrders.length === 0 ? (
            <p className="no-data">No orders yet</p>
          ) : (
            <div className="recent-list">
              {recentOrders.map(order => (
                <div key={order.id} className="recent-item">
                  <div className="recent-info">
                    <span className="recent-plan">{order.plan_name}</span>
                    <span className="recent-email">{order.email}</span>
                  </div>
                  <div className="recent-meta">
                    <span className="recent-price">₱{order.final_price?.toLocaleString()}</span>
                    <span className="recent-status">
                      {order.status.replace('_', ' ')}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="overview-section">
          <h3>Active Coupons</h3>
          {coupons.filter(c => c.is_active).length === 0 ? (
            <p className="no-data">No active coupons</p>
          ) : (
            <div className="recent-list">
              {coupons.filter(c => c.is_active).slice(0, 5).map(coupon => (
                <div key={coupon.id} className="recent-item">
                  <div className="recent-info">
                    <span className="coupon-code-small">{coupon.code}</span>
                    <span className="recent-email">
                      {coupon.discount_type === 'percentage' ? `${coupon.discount_value}% off` : `₱${coupon.discount_value} off`}
                    </span>
                  </div>
                  <div className="recent-meta">
                    <span className="recent-uses">{coupon.used_count}/{coupon.max_uses || '∞'} uses</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
