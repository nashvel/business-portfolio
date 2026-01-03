import { useState, useEffect } from 'react';
import { X, AlertTriangle } from 'lucide-react';
import type { Coupon } from '../../types';
import type { CouponForm } from './types';

interface Props {
  coupons: Coupon[];
  onCreateCoupon: (form: CouponForm) => Promise<void>;
  onToggleStatus: (id: string, isActive: boolean) => void;
  onDelete: (id: string) => void;
}

interface DeleteModalProps {
  isOpen: boolean;
  couponCode: string;
  onConfirm: () => void;
  onCancel: () => void;
}

function DeleteModal({ isOpen, couponCode, onConfirm, onCancel }: DeleteModalProps) {
  if (!isOpen) return null;
  return (
    <div className="delete-modal-overlay" onClick={onCancel}>
      <div className="delete-modal" onClick={e => e.stopPropagation()}>
        <div className="delete-modal-icon">
          <AlertTriangle size={48} />
        </div>
        <h3>Delete Coupon</h3>
        <p>Are you sure you want to delete "{couponCode}"? This action cannot be undone.</p>
        <div className="delete-modal-actions">
          <button className="cancel-btn" onClick={onCancel}>Cancel</button>
          <button className="confirm-btn" onClick={onConfirm}>Delete</button>
        </div>
      </div>
    </div>
  );
}

const formatDate = (date: string) => new Date(date).toLocaleDateString('en-US', { 
  year: 'numeric', month: 'short', day: 'numeric' 
});

export default function CouponsTab({ coupons, onCreateCoupon, onToggleStatus, onDelete }: Props) {
  const [showForm, setShowForm] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<{ id: string; code: string } | null>(null);
  const [form, setForm] = useState<CouponForm>({
    code: '',
    discount_type: 'percentage',
    discount_value: 0,
    min_order_amount: 0,
    max_uses: '',
    valid_until: ''
  });

  useEffect(() => {
    const check = () => setIsMobile(window.innerWidth <= 768);
    check();
    window.addEventListener('resize', check);
    return () => window.removeEventListener('resize', check);
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await onCreateCoupon(form);
    setForm({ code: '', discount_type: 'percentage', discount_value: 0, min_order_amount: 0, max_uses: '', valid_until: '' });
    setShowForm(false);
  };

  const handleDelete = () => {
    if (deleteTarget) {
      onDelete(deleteTarget.id);
      setDeleteTarget(null);
    }
  };

  const FormContent = () => (
    <form className="coupon-form-content" onSubmit={handleSubmit}>
      <div className="form-row">
        <input type="text" placeholder="Code (e.g. SAVE20)" value={form.code} onChange={e => setForm({...form, code: e.target.value})} required />
        <select value={form.discount_type} onChange={e => setForm({...form, discount_type: e.target.value as 'percentage' | 'fixed'})}>
          <option value="percentage">Percentage (%)</option>
          <option value="fixed">Fixed (₱)</option>
        </select>
      </div>
      <div className="form-row">
        <input type="number" placeholder="Discount Value" value={form.discount_value || ''} onChange={e => setForm({...form, discount_value: parseFloat(e.target.value)})} required />
        <input type="number" placeholder="Min Order (₱)" value={form.min_order_amount || ''} onChange={e => setForm({...form, min_order_amount: parseFloat(e.target.value)})} />
      </div>
      <div className="form-row">
        <input type="number" placeholder="Max Uses (empty = unlimited)" value={form.max_uses} onChange={e => setForm({...form, max_uses: e.target.value})} />
        <input type="date" value={form.valid_until} onChange={e => setForm({...form, valid_until: e.target.value})} />
      </div>
      <div className="form-actions">
        <button type="button" className="cancel-btn" onClick={() => setShowForm(false)}>Cancel</button>
        <button type="submit" className="submit-btn">Create Coupon</button>
      </div>
    </form>
  );

  return (
    <div className="coupons-section">
      <button className="add-coupon-btn" onClick={() => setShowForm(true)}>+ Add Coupon</button>

      {/* Desktop Modal */}
      {showForm && !isMobile && (
        <div className="coupon-modal-overlay" onClick={() => setShowForm(false)}>
          <div className="coupon-modal" onClick={e => e.stopPropagation()}>
            <div className="coupon-modal-header">
              <h3>New Coupon</h3>
              <button className="close-btn" onClick={() => setShowForm(false)}><X size={20} /></button>
            </div>
            <FormContent />
          </div>
        </div>
      )}

      {/* Mobile Bottom Sheet */}
      <div className={`bottom-sheet-overlay ${showForm && isMobile ? 'active' : ''}`} onClick={() => setShowForm(false)}>
        <div className={`bottom-sheet ${showForm && isMobile ? 'active' : ''}`} onClick={e => e.stopPropagation()}>
          <div className="bottom-sheet-header">
            <h3>New Coupon</h3>
            <button className="close-btn" onClick={() => setShowForm(false)}><X size={20} /></button>
          </div>
          <div className="bottom-sheet-content">
            <FormContent />
          </div>
        </div>
      </div>

      <div className="coupons-list">
        {coupons.length === 0 ? (
          <p className="no-coupons">No coupons yet.</p>
        ) : (
          coupons.map(coupon => (
            <div key={coupon.id} className={`coupon-card ${!coupon.is_active ? 'inactive' : ''}`}>
              <div className="coupon-header">
                <span className="coupon-code">{coupon.code}</span>
                <span className={`coupon-status ${coupon.is_active ? 'active' : 'inactive'}`}>
                  {coupon.is_active ? 'Active' : 'Inactive'}
                </span>
              </div>
              <div className="coupon-details">
                <span>{coupon.discount_type === 'percentage' ? `${coupon.discount_value}% off` : `₱${coupon.discount_value} off`}</span>
                {coupon.min_order_amount > 0 && <span>Min: ₱{coupon.min_order_amount}</span>}
                <span>Used: {coupon.used_count}{coupon.max_uses ? `/${coupon.max_uses}` : ''}</span>
                {coupon.valid_until && <span>Expires: {formatDate(coupon.valid_until)}</span>}
              </div>
              <div className="coupon-actions">
                <button onClick={() => onToggleStatus(coupon.id, coupon.is_active)}>
                  {coupon.is_active ? 'Disable' : 'Enable'}
                </button>
                <button className="delete-btn" onClick={() => setDeleteTarget({ id: coupon.id, code: coupon.code })}>Delete</button>
              </div>
            </div>
          ))
        )}
      </div>

      <DeleteModal
        isOpen={!!deleteTarget}
        couponCode={deleteTarget?.code || ''}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
