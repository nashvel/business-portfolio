-- Portfolio Database Schema

-- Payment Methods table (GCash numbers, etc.)
CREATE TABLE IF NOT EXISTS payment_methods (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  type VARCHAR(50) NOT NULL CHECK (type IN ('gcash', 'bank', 'meetup')),
  name VARCHAR(100) NOT NULL,
  account_number VARCHAR(100),
  account_name VARCHAR(255),
  instructions TEXT,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Pricing Plans table
CREATE TABLE IF NOT EXISTS pricing_plans (
  id VARCHAR(50) PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  description TEXT,
  price DECIMAL(10, 2) NOT NULL,
  features TEXT[] DEFAULT '{}',
  delivery_days INTEGER NOT NULL,
  revisions INTEGER NOT NULL,
  popular BOOLEAN DEFAULT false,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Orders table
CREATE TABLE IF NOT EXISTS orders (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  plan_id VARCHAR(50),
  plan_name VARCHAR(100) NOT NULL,
  original_price DECIMAL(10, 2) NOT NULL,
  discount_amount DECIMAL(10, 2) DEFAULT 0,
  final_price DECIMAL(10, 2) NOT NULL,
  coupon_code VARCHAR(50),
  requirements TEXT,
  email VARCHAR(255) NOT NULL,
  app_type VARCHAR(50),
  tech_stack VARCHAR(100),
  features TEXT[],
  payment_method VARCHAR(50) CHECK (payment_method IN ('gcash', 'meetup')),
  receipt_url TEXT,
  location_lat DECIMAL(10, 8),
  location_lng DECIMAL(11, 8),
  ip_address VARCHAR(45),
  user_agent TEXT,
  status VARCHAR(50) DEFAULT 'pending_payment' CHECK (status IN ('pending_payment', 'pending_review', 'in_progress', 'completed', 'cancelled')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Contracts table
CREATE TABLE IF NOT EXISTS contracts (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  order_id UUID REFERENCES orders(id) ON DELETE CASCADE,
  client_name VARCHAR(255) NOT NULL,
  client_email VARCHAR(255) NOT NULL,
  service_description TEXT,
  price DECIMAL(10, 2) NOT NULL,
  terms TEXT,
  signature TEXT,
  signed_at TIMESTAMP WITH TIME ZONE,
  ip_address VARCHAR(45),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Projects table
CREATE TABLE IF NOT EXISTS projects (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  title VARCHAR(255) NOT NULL,
  description TEXT,
  image_url TEXT,
  tech_stack TEXT[] DEFAULT '{}',
  live_url TEXT,
  github_url TEXT,
  featured BOOLEAN DEFAULT false,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Skills table
CREATE TABLE IF NOT EXISTS skills (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  category VARCHAR(50) CHECK (category IN ('frontend', 'backend', 'tools', 'other')),
  proficiency INTEGER CHECK (proficiency >= 0 AND proficiency <= 100),
  icon TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Experience table
CREATE TABLE IF NOT EXISTS experiences (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  company VARCHAR(255) NOT NULL,
  position VARCHAR(255) NOT NULL,
  start_date DATE NOT NULL,
  end_date DATE,
  description TEXT,
  current BOOLEAN DEFAULT false,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Contact messages table
CREATE TABLE IF NOT EXISTS contact_messages (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  email VARCHAR(255) NOT NULL,
  message TEXT NOT NULL,
  ip_address VARCHAR(45),
  user_agent TEXT,
  read BOOLEAN DEFAULT false,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Discount coupons table
CREATE TABLE IF NOT EXISTS coupons (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  code VARCHAR(50) UNIQUE NOT NULL,
  discount_type VARCHAR(20) NOT NULL CHECK (discount_type IN ('percentage', 'fixed')),
  discount_value DECIMAL(10, 2) NOT NULL,
  min_order_amount DECIMAL(10, 2) DEFAULT 0,
  max_uses INTEGER,
  used_count INTEGER DEFAULT 0,
  valid_from TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  valid_until TIMESTAMP WITH TIME ZONE,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Profile table (single row for portfolio owner)
CREATE TABLE IF NOT EXISTS profile (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  title VARCHAR(255),
  bio TEXT,
  avatar_url TEXT,
  resume_url TEXT,
  email VARCHAR(255),
  location VARCHAR(255),
  social_links JSONB DEFAULT '{}',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Site stats table (single row for portfolio stats)
CREATE TABLE IF NOT EXISTS site_stats (
  id VARCHAR(50) PRIMARY KEY DEFAULT 'main',
  projects_completed INTEGER DEFAULT 0,
  clients_served INTEGER DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable Row Level Security
ALTER TABLE pricing_plans ENABLE ROW LEVEL SECURITY;
ALTER TABLE orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE contracts ENABLE ROW LEVEL SECURITY;
ALTER TABLE projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE skills ENABLE ROW LEVEL SECURITY;
ALTER TABLE experiences ENABLE ROW LEVEL SECURITY;
ALTER TABLE contact_messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE profile ENABLE ROW LEVEL SECURITY;
ALTER TABLE site_stats ENABLE ROW LEVEL SECURITY;
ALTER TABLE payment_methods ENABLE ROW LEVEL SECURITY;
ALTER TABLE coupons ENABLE ROW LEVEL SECURITY;

-- Coupons - public read for active coupons
CREATE POLICY "Public read active coupons" ON coupons
  FOR SELECT USING (is_active = true AND (valid_until IS NULL OR valid_until > NOW()));

-- Coupons - authenticated users can manage (you're the only one who can login)
CREATE POLICY "Auth users can insert coupons" ON coupons
  FOR INSERT WITH CHECK (auth.uid() IS NOT NULL);

CREATE POLICY "Auth users can update coupons" ON coupons
  FOR UPDATE USING (auth.uid() IS NOT NULL);

CREATE POLICY "Auth users can delete coupons" ON coupons
  FOR DELETE USING (auth.uid() IS NOT NULL);

CREATE POLICY "Auth users can read all coupons" ON coupons
  FOR SELECT USING (auth.uid() IS NOT NULL);

-- Payment methods - public read
CREATE POLICY "Public read access for payment_methods" ON payment_methods
  FOR SELECT USING (is_active = true);

-- Auth users can manage payment methods
CREATE POLICY "Auth users can insert payment_methods" ON payment_methods
  FOR INSERT WITH CHECK (auth.uid() IS NOT NULL);

CREATE POLICY "Auth users can update payment_methods" ON payment_methods
  FOR UPDATE USING (auth.uid() IS NOT NULL);

CREATE POLICY "Auth users can delete payment_methods" ON payment_methods
  FOR DELETE USING (auth.uid() IS NOT NULL);

CREATE POLICY "Auth users can read all payment_methods" ON payment_methods
  FOR SELECT USING (auth.uid() IS NOT NULL);

-- Pricing plans - public read
CREATE POLICY "Public read access for pricing_plans" ON pricing_plans
  FOR SELECT USING (true);

-- Orders - users can only see their own orders
CREATE POLICY "Users can view own orders" ON orders
  FOR SELECT USING (auth.uid() = user_id OR user_id IS NULL);

CREATE POLICY "Anyone can create orders" ON orders
  FOR INSERT WITH CHECK (true);

CREATE POLICY "Users can update own orders" ON orders
  FOR UPDATE USING (auth.uid() = user_id);

-- Contracts - users can only see contracts for their orders
CREATE POLICY "Users can view own contracts" ON contracts
  FOR SELECT USING (
    EXISTS (SELECT 1 FROM orders WHERE orders.id = contracts.order_id AND orders.user_id = auth.uid())
  );

CREATE POLICY "Users can create contracts" ON contracts
  FOR INSERT WITH CHECK (
    EXISTS (SELECT 1 FROM orders WHERE orders.id = contracts.order_id AND orders.user_id = auth.uid())
  );

-- Public read access for portfolio content
CREATE POLICY "Public read access for projects" ON projects
  FOR SELECT USING (true);

CREATE POLICY "Public read access for skills" ON skills
  FOR SELECT USING (true);

CREATE POLICY "Public read access for experiences" ON experiences
  FOR SELECT USING (true);

CREATE POLICY "Public read access for profile" ON profile
  FOR SELECT USING (true);

-- Site stats - public read, auth users can manage
CREATE POLICY "Public read access for site_stats" ON site_stats
  FOR SELECT USING (true);

CREATE POLICY "Auth users can insert site_stats" ON site_stats
  FOR INSERT WITH CHECK (auth.uid() IS NOT NULL);

CREATE POLICY "Auth users can update site_stats" ON site_stats
  FOR UPDATE USING (auth.uid() IS NOT NULL);

-- Allow anyone to insert contact messages
CREATE POLICY "Anyone can submit contact messages" ON contact_messages
  FOR INSERT WITH CHECK (true);

-- Auth users can read all contact messages
CREATE POLICY "Auth users can read contact messages" ON contact_messages
  FOR SELECT USING (auth.uid() IS NOT NULL);

-- Auth users can update contact messages (mark as read)
CREATE POLICY "Auth users can update contact messages" ON contact_messages
  FOR UPDATE USING (auth.uid() IS NOT NULL);

-- Auth users can delete contact messages
CREATE POLICY "Auth users can delete contact messages" ON contact_messages
  FOR DELETE USING (auth.uid() IS NOT NULL);

-- Sample payment methods
INSERT INTO payment_methods (type, name, account_number, account_name, instructions) VALUES
  ('gcash', 'GCash', '09123456789', 'Nacht Dev', 'Send payment to this GCash number and upload the receipt screenshot.');

-- Sample data
INSERT INTO projects (title, description, image_url, tech_stack, live_url, github_url, featured) VALUES
  ('E-Commerce Platform', 'A full-stack e-commerce solution with cart, checkout, and payment integration.', 'https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?w=600', ARRAY['React', 'Node.js', 'PostgreSQL', 'Stripe'], 'https://example.com', 'https://github.com', true),
  ('Task Management App', 'A collaborative task management tool with real-time updates and team features.', 'https://images.unsplash.com/photo-1611224923853-80b023f02d71?w=600', ARRAY['React', 'TypeScript', 'Supabase', 'Tailwind'], 'https://example.com', 'https://github.com', true),
  ('Weather Dashboard', 'A beautiful weather app with forecasts, maps, and location-based alerts.', 'https://images.unsplash.com/photo-1504608524841-42fe6f032b4b?w=600', ARRAY['React', 'OpenWeather API', 'Chart.js'], 'https://example.com', 'https://github.com', false);

INSERT INTO skills (name, category, proficiency) VALUES
  ('React', 'frontend', 90),
  ('TypeScript', 'frontend', 85),
  ('Node.js', 'backend', 80),
  ('PostgreSQL', 'backend', 75),
  ('Python', 'backend', 70),
  ('Git', 'tools', 85);

-- Insert default pricing plans
INSERT INTO pricing_plans (id, name, description, price, features, delivery_days, revisions, popular) VALUES
  ('student', 'Student', 'Affordable solutions for students and personal projects', 2000, ARRAY['Full stack (frontend + backend)', 'Framework of your choice', 'Localhost only (no deployment)', 'Basic AI integration', '2 revision rounds', '3-7 days delivery'], 7, 2, false),
  ('business', 'Business', 'For small to medium businesses needing professional solutions', 10000, ARRAY['Multi-page application', 'User authentication', 'Database integration', 'Admin dashboard', 'Payment integration', 'API development', '4 revision rounds', '14-day delivery'], 14, 4, true),
  ('company', 'Company', 'Full-scale enterprise solutions for large organizations', 50000, ARRAY['Complete custom system', 'Multiple user roles', 'Advanced analytics', 'Third-party integrations', 'Mobile app included', 'Priority support', 'Source code ownership', '8 revision rounds', '30-day delivery'], 30, 8, false);


-- Storage bucket for order receipts
-- Run this in Supabase SQL Editor:
-- INSERT INTO storage.buckets (id, name, public) VALUES ('orders', 'orders', true);

-- Storage policy for receipts (allow anyone to upload)
-- CREATE POLICY "Anyone can upload receipts" ON storage.objects
--   FOR INSERT WITH CHECK (bucket_id = 'orders');

-- CREATE POLICY "Public read access for receipts" ON storage.objects
--   FOR SELECT USING (bucket_id = 'orders');


-- Admin policies for pricing_plans (authenticated users can manage)
CREATE POLICY "Auth users can insert pricing_plans" ON pricing_plans
  FOR INSERT WITH CHECK (auth.uid() IS NOT NULL);

CREATE POLICY "Auth users can update pricing_plans" ON pricing_plans
  FOR UPDATE USING (auth.uid() IS NOT NULL);

CREATE POLICY "Auth users can delete pricing_plans" ON pricing_plans
  FOR DELETE USING (auth.uid() IS NOT NULL);

-- Admin policies for projects (authenticated users can manage)
CREATE POLICY "Auth users can insert projects" ON projects
  FOR INSERT WITH CHECK (auth.uid() IS NOT NULL);

CREATE POLICY "Auth users can update projects" ON projects
  FOR UPDATE USING (auth.uid() IS NOT NULL);

CREATE POLICY "Auth users can delete projects" ON projects
  FOR DELETE USING (auth.uid() IS NOT NULL);

-- Admin can view and update all orders
CREATE POLICY "Auth users can view all orders" ON orders
  FOR SELECT USING (auth.uid() IS NOT NULL);

CREATE POLICY "Auth users can update all orders" ON orders
  FOR UPDATE USING (auth.uid() IS NOT NULL);


-- User profiles table (tracks users who have logged in)
CREATE TABLE IF NOT EXISTS user_profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email VARCHAR(255),
  user_metadata JSONB DEFAULT '{}',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  last_sign_in_at TIMESTAMP WITH TIME ZONE
);

ALTER TABLE user_profiles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Auth users can view all user_profiles" ON user_profiles
  FOR SELECT USING (auth.uid() IS NOT NULL);

CREATE POLICY "Auth users can insert user_profiles" ON user_profiles
  FOR INSERT WITH CHECK (auth.uid() IS NOT NULL);

CREATE POLICY "Auth users can update user_profiles" ON user_profiles
  FOR UPDATE USING (auth.uid() IS NOT NULL);

-- Function to sync user data on login
CREATE OR REPLACE FUNCTION public.handle_user_login()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.user_profiles (id, email, user_metadata, created_at, last_sign_in_at)
  VALUES (
    NEW.id,
    NEW.email,
    NEW.raw_user_meta_data,
    COALESCE(NEW.created_at, NOW()),
    NOW()
  )
  ON CONFLICT (id) DO UPDATE SET
    email = EXCLUDED.email,
    user_metadata = EXCLUDED.user_metadata,
    last_sign_in_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger to sync on auth.users changes
DROP TRIGGER IF EXISTS on_auth_user_login ON auth.users;
CREATE TRIGGER on_auth_user_login
  AFTER INSERT OR UPDATE ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_user_login();
