export interface Project {
  id: string;
  title: string;
  description: string;
  image_url: string;
  tech_stack: string[];
  live_url?: string;
  github_url?: string;
  featured: boolean;
  created_at: string;
}

export interface PricingPlan {
  id: string;
  name: string;
  description: string;
  price: number;
  features: string[];
  delivery_days: number;
  revisions: number;
  popular?: boolean;
}

export interface ServiceOrder {
  id: string;
  user_id: string;
  plan_id: string;
  plan_name: string;
  price: number;
  requirements: string;
  status: 'pending_contract' | 'pending_payment' | 'paid' | 'in_progress' | 'completed' | 'cancelled';
  contract_signed: boolean;
  contract_signed_at?: string;
  payment_status: 'pending' | 'paid' | 'refunded';
  payment_id?: string;
  created_at: string;
  updated_at: string;
}

export interface Contract {
  id: string;
  order_id: string;
  client_name: string;
  client_email: string;
  service_description: string;
  price: number;
  terms: string;
  signature?: string;
  signed_at?: string;
  ip_address?: string;
  created_at: string;
}

export interface User {
  id: string;
  email: string;
  full_name: string;
  avatar_url?: string;
  created_at: string;
}

export interface ContactMessage {
  id?: string;
  name: string;
  email: string;
  message: string;
  created_at?: string;
}

export interface Coupon {
  id: string;
  code: string;
  discount_type: 'percentage' | 'fixed';
  discount_value: number;
  min_order_amount: number;
  max_uses: number | null;
  used_count: number;
  valid_from: string;
  valid_until: string | null;
  is_active: boolean;
  created_at: string;
}
