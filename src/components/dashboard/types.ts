export interface Order {
  id: string;
  plan_name: string;
  original_price: number;
  discount_amount: number;
  final_price: number;
  coupon_code: string | null;
  requirements: string;
  email: string;
  app_type: string;
  tech_stack: string;
  features: string[];
  payment_method: string;
  receipt_url: string | null;
  status: string;
  ip_address: string;
  user_agent: string;
  created_at: string;
}

export interface CouponForm {
  code: string;
  discount_type: 'percentage' | 'fixed';
  discount_value: number;
  min_order_amount: number;
  max_uses: string;
  valid_until: string;
}
