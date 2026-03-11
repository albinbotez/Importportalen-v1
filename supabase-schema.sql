-- =============================================
-- Avgiftsportalen – Supabase Database Schema
-- =============================================

-- 1. TABLES
-- =============================================

-- Bars (customers)
CREATE TABLE bars (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  org_number TEXT NOT NULL,
  contact_person TEXT NOT NULL,
  email TEXT NOT NULL,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- User profiles (linked to auth.users)
CREATE TABLE profiles (
  id UUID REFERENCES auth.users(id) ON DELETE CASCADE PRIMARY KEY,
  email TEXT NOT NULL,
  role TEXT NOT NULL CHECK (role IN ('superadmin', 'baradmin')),
  bar_id UUID REFERENCES bars(id) ON DELETE SET NULL,
  full_name TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- Products per bar
CREATE TABLE products (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  bar_id UUID NOT NULL REFERENCES bars(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  product_type TEXT NOT NULL CHECK (product_type IN ('brennevin', 'vin_sterkol', 'svakol', 'lettol')),
  alcohol_percentage NUMERIC(5,2) NOT NULL,
  sale_price NUMERIC(10,2),
  purchase_price NUMERIC(10,2),
  country TEXT DEFAULT '',
  created_at TIMESTAMPTZ DEFAULT now()
);

-- Sales records (daily)
CREATE TABLE sales (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  bar_id UUID NOT NULL REFERENCES bars(id) ON DELETE CASCADE,
  product_id UUID NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  sale_date DATE NOT NULL DEFAULT CURRENT_DATE,
  liters NUMERIC(10,2) NOT NULL,
  calculated_tax NUMERIC(12,2) NOT NULL,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- 2. INDEXES
-- =============================================

CREATE INDEX idx_products_bar_id ON products(bar_id);
CREATE INDEX idx_sales_bar_id ON sales(bar_id);
CREATE INDEX idx_sales_date ON sales(bar_id, sale_date);
CREATE INDEX idx_profiles_bar_id ON profiles(bar_id);

-- 3. ROW LEVEL SECURITY (RLS)
-- =============================================

ALTER TABLE bars ENABLE ROW LEVEL SECURITY;
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE products ENABLE ROW LEVEL SECURITY;
ALTER TABLE sales ENABLE ROW LEVEL SECURITY;

-- Bars: superadmin sees all, baradmin sees own
CREATE POLICY "Superadmin can manage all bars"
  ON bars FOR ALL
  USING (
    EXISTS (SELECT 1 FROM profiles WHERE profiles.id = auth.uid() AND profiles.role = 'superadmin')
  );

CREATE POLICY "Baradmin can view own bar"
  ON bars FOR SELECT
  USING (
    id IN (SELECT bar_id FROM profiles WHERE profiles.id = auth.uid())
  );

-- Profiles: users can read own profile, superadmin can manage all
CREATE POLICY "Users can read own profile"
  ON profiles FOR SELECT
  USING (id = auth.uid());

CREATE POLICY "Superadmin can manage all profiles"
  ON profiles FOR ALL
  USING (
    EXISTS (SELECT 1 FROM profiles WHERE profiles.id = auth.uid() AND profiles.role = 'superadmin')
  );

-- Products: baradmin manages own bar's products, superadmin sees all
CREATE POLICY "Baradmin can manage own products"
  ON products FOR ALL
  USING (
    bar_id IN (SELECT bar_id FROM profiles WHERE profiles.id = auth.uid())
  );

CREATE POLICY "Superadmin can view all products"
  ON products FOR SELECT
  USING (
    EXISTS (SELECT 1 FROM profiles WHERE profiles.id = auth.uid() AND profiles.role = 'superadmin')
  );

-- Sales: baradmin manages own bar's sales, superadmin sees all
CREATE POLICY "Baradmin can manage own sales"
  ON sales FOR ALL
  USING (
    bar_id IN (SELECT bar_id FROM profiles WHERE profiles.id = auth.uid())
  );

CREATE POLICY "Superadmin can view all sales"
  ON sales FOR SELECT
  USING (
    EXISTS (SELECT 1 FROM profiles WHERE profiles.id = auth.uid() AND profiles.role = 'superadmin')
  );

-- 4. SEED SUPERADMIN
-- =============================================
-- After running this schema, create a superadmin user:
--
-- 1. Go to Supabase Dashboard > Authentication > Users
-- 2. Create a user with your email/password
-- 3. Copy the user's UUID, then run:
--
-- INSERT INTO profiles (id, email, role, bar_id, full_name)
-- VALUES ('YOUR-USER-UUID', 'din@epost.no', 'superadmin', NULL, 'Ditt Navn');
