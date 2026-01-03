import { useState, useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { supabase, isSupabaseConfigured } from '../lib/supabase';
import './Order.css';

interface PaymentMethod {
  id: string;
  type: string;
  name: string;
  account_number: string;
  account_name: string;
  instructions: string;
}

export default function Order() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  
  const packageType = searchParams.get('package') || 'student';
  const features = searchParams.get('features')?.split(',') || [];
  const originalTotal = parseInt(searchParams.get('total') || '0');
  const appType = searchParams.get('appType') || 'web';
  const stack = searchParams.get('stack') || '';

  const [step, setStep] = useState(1);
  const [email, setEmail] = useState('');
  const [requirements, setRequirements] = useState('');
  const [couponCode, setCouponCode] = useState('');
  const [discount, setDiscount] = useState(0);
  const [couponError, setCouponError] = useState('');
  const [couponApplied, setCouponApplied] = useState(false);
  const [couponLoading, setCouponLoading] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState<'gcash' | 'meetup'>('gcash');
  const [receiptFile, setReceiptFile] = useState<File | null>(null);
  const [receiptPreview, setReceiptPreview] = useState('');
  const [paymentMethods, setPaymentMethods] = useState<PaymentMethod[]>([]);
  const [locationGranted, setLocationGranted] = useState(false);
  const [location, setLocation] = useState<{ lat: number; lng: number } | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [ipAddress, setIpAddress] = useState('');

  const finalTotal = originalTotal - discount;

  useEffect(() => {
    fetch('https://api.ipify.org?format=json')
      .then(res => res.json())
      .then(data => setIpAddress(data.ip))
      .catch(() => {});
  }, []);

  const applyCoupon = async () => {
    if (!couponCode.trim() || couponLoading) return;
    setCouponError('');
    setCouponLoading(true);
    
    if (!isSupabaseConfigured || !supabase) {
      setCouponError('Coupons not available');
      setCouponLoading(false);
      return;
    }

    try {
      const { data, error } = await supabase
        .from('coupons')
        .select('*')
        .eq('code', couponCode.toUpperCase())
        .eq('is_active', true)
        .single();

      if (error || !data) {
        setCouponError('Invalid coupon code');
        setCouponLoading(false);
        return;
      }

      if (data.valid_until && new Date(data.valid_until) < new Date()) {
        setCouponError('Coupon has expired');
        setCouponLoading(false);
        return;
      }

      if (data.max_uses && data.used_count >= data.max_uses) {
        setCouponError('Coupon usage limit reached');
        setCouponLoading(false);
        return;
      }

      if (data.min_order_amount && originalTotal < data.min_order_amount) {
        setCouponError(`Minimum order ₱${data.min_order_amount.toLocaleString()}`);
        setCouponLoading(false);
        return;
      }

      let discountAmount = 0;
      if (data.discount_type === 'percentage') {
        discountAmount = Math.round(originalTotal * (data.discount_value / 100));
      } else {
        discountAmount = data.discount_value;
      }

      setDiscount(discountAmount);
      setCouponApplied(true);
    } catch (err) {
      setCouponError('Failed to apply coupon');
    } finally {
      setCouponLoading(false);
    }
  };

  const removeCoupon = () => {
    setCouponCode('');
    setDiscount(0);
    setCouponApplied(false);
    setCouponError('');
  };

  useEffect(() => {
    if (isSupabaseConfigured) {
      fetchPaymentMethods();
    } else {
      setPaymentMethods([{
        id: '1',
        type: 'gcash',
        name: 'GCash',
        account_number: '09123456789',
        account_name: 'Nacht Dev',
        instructions: 'Send payment to this GCash number and upload the receipt screenshot.'
      }]);
    }
  }, []);

  const fetchPaymentMethods = async () => {
    const { data } = await supabase!.from('payment_methods').select('*').eq('is_active', true);
    if (data) setPaymentMethods(data);
  };

  const requestLocation = () => {
    if (!navigator.geolocation) {
      setError('Geolocation is not supported by your browser');
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        setLocation({
          lat: position.coords.latitude,
          lng: position.coords.longitude
        });
        setLocationGranted(true);
        setError('');
      },
      (err) => {
        setError('Location access is required for security purposes. Please enable location access.');
        console.error(err);
      },
      { enableHighAccuracy: true }
    );
  };

  const handleReceiptChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setReceiptFile(file);
      const reader = new FileReader();
      reader.onloadend = () => setReceiptPreview(reader.result as string);
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async () => {
    if (!email || !requirements) {
      setError('Please fill in all required fields');
      return;
    }
    if (!locationGranted) {
      setError('Location access is required');
      return;
    }
    if (paymentMethod === 'gcash' && !receiptFile) {
      setError('Please upload your payment receipt');
      return;
    }

    setLoading(true);
    setError('');

    try {
      let receiptUrl = '';
      
      if (receiptFile && isSupabaseConfigured) {
        const fileName = `receipts/${Date.now()}-${receiptFile.name}`;
        const { error: uploadError } = await supabase!.storage
          .from('orders')
          .upload(fileName, receiptFile);
        
        if (uploadError) throw uploadError;
        
        const { data: urlData } = supabase!.storage.from('orders').getPublicUrl(fileName);
        receiptUrl = urlData.publicUrl;
      }

      const orderData = {
        plan_id: packageType,
        plan_name: packageType.charAt(0).toUpperCase() + packageType.slice(1),
        original_price: originalTotal,
        discount_amount: discount,
        final_price: finalTotal,
        coupon_code: couponApplied ? couponCode.toUpperCase() : null,
        requirements,
        email,
        app_type: appType,
        tech_stack: stack,
        features,
        payment_method: paymentMethod,
        receipt_url: receiptUrl,
        location_lat: location?.lat,
        location_lng: location?.lng,
        ip_address: ipAddress,
        user_agent: navigator.userAgent,
        status: 'pending_review'
      };

      if (isSupabaseConfigured) {
        const { error: insertError } = await supabase!.from('orders').insert(orderData);
        if (insertError) throw insertError;
      }

      navigate('/order/success');
    } catch (err) {
      setError('Failed to submit order. Please try again.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const gcashMethod = paymentMethods.find(m => m.type === 'gcash');

  return (
    <div className="order-page">
      <div className="order-container">
        <div className="order-sidebar">
          <h2>Order Summary</h2>
          <div className="summary-card">
            <div className="summary-row">
              <span>Package</span>
              <span className="value">{packageType.charAt(0).toUpperCase() + packageType.slice(1)}</span>
            </div>
            <div className="summary-row">
              <span>App Type</span>
              <span className="value">{appType}</span>
            </div>
            <div className="summary-row">
              <span>Tech Stack</span>
              <span className="value">{stack}</span>
            </div>
            <div className="summary-features">
              <span>Features:</span>
              <div className="feature-tags">
                {features.map(f => <span key={f} className="tag">{f}</span>)}
              </div>
            </div>
            
            <div className="coupon-section">
              {!couponApplied ? (
                <div className="coupon-input">
                  <input
                    type="text"
                    value={couponCode}
                    onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
                    placeholder="Coupon code"
                    disabled={couponLoading}
                  />
                  <button type="button" onClick={applyCoupon} disabled={couponLoading}>
                    {couponLoading ? '...' : 'Apply'}
                  </button>
                </div>
              ) : (
                <div className="coupon-applied">
                  <span>✓ {couponCode}</span>
                  <button type="button" onClick={removeCoupon}>Remove</button>
                </div>
              )}
              {couponError && <p className="coupon-error">{couponError}</p>}
            </div>

            <div className="summary-total">
              {discount > 0 && (
                <>
                  <div className="subtotal-row">
                    <span>Subtotal</span>
                    <span>₱{originalTotal.toLocaleString()}</span>
                  </div>
                  <div className="discount-row">
                    <span>Discount</span>
                    <span className="discount-amount">-₱{discount.toLocaleString()}</span>
                  </div>
                </>
              )}
              <div className="total-row">
                <span>Total</span>
                <span className="total-price">₱{finalTotal.toLocaleString()}</span>
              </div>
            </div>
          </div>

          <div className="steps-indicator">
            <div className={`step ${step >= 1 ? 'active' : ''}`}>
              <span className="step-num">1</span>
              <span>Project Details</span>
            </div>
            <div className={`step ${step >= 2 ? 'active' : ''}`}>
              <span className="step-num">2</span>
              <span>Payment</span>
            </div>
          </div>
        </div>

        <div className="order-main">
          {step === 1 && (
            <div className="order-step">
              <h2>Project Details</h2>
              
              <div className="form-group">
                <label>Email Address *</label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="your@email.com"
                  required
                />
                <p className="hint">We'll notify you about your order status</p>
              </div>

              <div className="form-group">
                <label>Project Requirements *</label>
                <textarea
                  value={requirements}
                  onChange={(e) => setRequirements(e.target.value)}
                  placeholder="Describe your project in detail...&#10;&#10;Include:&#10;- What the app should do&#10;- Key features needed&#10;- Any design preferences&#10;- Reference websites (if any)"
                  rows={8}
                  className="requirements-textarea"
                />
              </div>

              <div className="location-section">
                <h3>Security Verification</h3>
                <p>Location access is required for security purposes.</p>
                {!locationGranted ? (
                  <button type="button" className="location-btn" onClick={requestLocation}>
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/>
                      <circle cx="12" cy="10" r="3"/>
                    </svg>
                    Enable Location
                  </button>
                ) : (
                  <div className="location-granted">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/>
                      <polyline points="22 4 12 14.01 9 11.01"/>
                    </svg>
                    Location verified
                  </div>
                )}
              </div>

              {error && <p className="error-msg">{error}</p>}

              <button
                className="next-btn"
                onClick={() => {
                  if (!email || !requirements) {
                    setError('Please fill in all required fields');
                    return;
                  }
                  if (!locationGranted) {
                    setError('Location access is required');
                    return;
                  }
                  setError('');
                  setStep(2);
                }}
              >
                Continue to Payment
              </button>
            </div>
          )}

          {step === 2 && (
            <div className="order-step">
              <h2>Payment Method</h2>
              
              <div className="payment-options">
                <label className={`payment-option ${paymentMethod === 'gcash' ? 'selected' : ''}`}>
                  <input
                    type="radio"
                    name="payment"
                    checked={paymentMethod === 'gcash'}
                    onChange={() => setPaymentMethod('gcash')}
                  />
                  <div className="option-content">
                    <span className="option-title">GCash</span>
                    <span className="option-desc">Pay via GCash and upload receipt</span>
                  </div>
                </label>

                <label className={`payment-option ${paymentMethod === 'meetup' ? 'selected' : ''}`}>
                  <input
                    type="radio"
                    name="payment"
                    checked={paymentMethod === 'meetup'}
                    onChange={() => setPaymentMethod('meetup')}
                  />
                  <div className="option-content">
                    <span className="option-title">Meet Up</span>
                    <span className="option-desc">Pay in person (local only)</span>
                  </div>
                </label>
              </div>

              {paymentMethod === 'gcash' && gcashMethod && (
                <div className="gcash-details">
                  <div className="gcash-info">
                    <h4>Send payment to:</h4>
                    <p className="gcash-number">{gcashMethod.account_number}</p>
                    <p className="gcash-name">{gcashMethod.account_name}</p>
                    <p className="gcash-amount">Amount: ₱{finalTotal.toLocaleString()}</p>
                  </div>

                  <div className="receipt-upload">
                    <label>Upload Receipt Screenshot *</label>
                    <div className="upload-area">
                      {receiptPreview ? (
                        <div className="receipt-preview">
                          <img src={receiptPreview} alt="Receipt" />
                          <button type="button" onClick={() => { setReceiptFile(null); setReceiptPreview(''); }}>
                            Remove
                          </button>
                        </div>
                      ) : (
                        <label className="upload-label">
                          <input type="file" accept="image/*" onChange={handleReceiptChange} />
                          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
                            <polyline points="17 8 12 3 7 8"/>
                            <line x1="12" y1="3" x2="12" y2="15"/>
                          </svg>
                          <span>Click to upload receipt</span>
                        </label>
                      )}
                    </div>
                  </div>
                </div>
              )}

              {paymentMethod === 'meetup' && (
                <div className="meetup-info">
                  <p>We'll contact you via email to arrange a meetup location and time.</p>
                  <p>Payment will be collected in person before development starts.</p>
                </div>
              )}

              {error && <p className="error-msg">{error}</p>}

              <div className="step-buttons">
                <button className="back-btn" onClick={() => setStep(1)}>Back</button>
                <button className="submit-btn" onClick={handleSubmit} disabled={loading}>
                  {loading ? 'Submitting...' : 'Submit Order'}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
