export function StatsSkeleton() {
  return (
    <div className="dashboard-stats">
      {[1, 2, 3].map(i => (
        <div key={i} className="stat-card skeleton">
          <div className="skeleton-value" />
          <div className="skeleton-label" />
        </div>
      ))}
    </div>
  );
}

export function OrderCardSkeleton() {
  return (
    <div className="order-card skeleton">
      <div className="order-header">
        <div className="skeleton-title" />
        <div className="skeleton-badge" />
      </div>
      <div className="skeleton-email" />
      <div className="skeleton-text" />
      <div className="skeleton-text short" />
      <div className="order-meta">
        <div className="skeleton-price" />
        <div className="skeleton-date" />
      </div>
    </div>
  );
}

export function OrderListSkeleton() {
  return (
    <div className="orders-list">
      {[1, 2, 3].map(i => <OrderCardSkeleton key={i} />)}
    </div>
  );
}

export function CouponsSkeleton() {
  return (
    <div className="coupons-section">
      <div className="skeleton-btn" style={{ height: '44px', width: '140px', marginBottom: '1.5rem' }} />
      <div className="coupons-list">
        {[1, 2, 3].map(i => (
          <div key={i} className="coupon-card skeleton">
            <div className="coupon-header">
              <div className="skeleton-code" />
              <div className="skeleton-badge" />
            </div>
            <div className="coupon-details">
              <div className="skeleton-text" style={{ width: '30%' }} />
              <div className="skeleton-text" style={{ width: '25%' }} />
              <div className="skeleton-text" style={{ width: '20%' }} />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function SettingsSkeleton() {
  return (
    <div className="settings-tab skeleton">
      <div className="settings-nav">
        <div className="skeleton-tab" />
        <div className="skeleton-tab" />
      </div>
      <div className="settings-section">
        <div className="section-header">
          <div className="skeleton-title" style={{ width: '120px', height: '1.5rem' }} />
          <div className="skeleton-btn" style={{ width: '80px', height: '36px' }} />
        </div>
        <div className="items-list">
          {[1, 2, 3].map(i => (
            <div key={i} className="item-card skeleton">
              <div className="item-info">
                <div className="skeleton-title" style={{ width: '150px', height: '1rem', marginBottom: '0.5rem' }} />
                <div className="skeleton-text" style={{ width: '200px', height: '0.85rem' }} />
              </div>
              <div className="item-actions">
                <div className="skeleton-btn" style={{ width: '50px', height: '30px' }} />
                <div className="skeleton-btn" style={{ width: '50px', height: '30px' }} />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export function UsersSkeleton() {
  return (
    <div className="users-list">
      {[1, 2, 3, 4].map(i => (
        <div key={i} className="user-card skeleton">
          <div className="skeleton-avatar" />
          <div className="user-info">
            <div className="skeleton-title" />
            <div className="skeleton-text" />
          </div>
          <div className="user-meta">
            <div className="skeleton-date" />
            <div className="skeleton-date" />
          </div>
        </div>
      ))}
    </div>
  );
}
