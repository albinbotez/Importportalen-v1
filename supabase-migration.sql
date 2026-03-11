-- =============================================
-- Migration: Add product fields & change sales to daily
-- Run this in Supabase SQL Editor
-- =============================================

-- 1. Add new columns to products
ALTER TABLE products ADD COLUMN IF NOT EXISTS sale_price NUMERIC(10,2);
ALTER TABLE products ADD COLUMN IF NOT EXISTS purchase_price NUMERIC(10,2);
ALTER TABLE products ADD COLUMN IF NOT EXISTS country TEXT DEFAULT '';

-- 2. Change sales from weekly to daily
-- Add new sale_date column
ALTER TABLE sales ADD COLUMN IF NOT EXISTS sale_date DATE;

-- Migrate existing data: convert week_number/year to a date (Monday of that week)
UPDATE sales
SET sale_date = make_date(year, 1, 4) + ((week_number - 1) * 7) * INTERVAL '1 day'
WHERE sale_date IS NULL AND week_number IS NOT NULL;

-- Set default for new rows
ALTER TABLE sales ALTER COLUMN sale_date SET DEFAULT CURRENT_DATE;

-- Drop old columns (optional - do after verifying data)
-- ALTER TABLE sales DROP COLUMN IF EXISTS week_number;
-- ALTER TABLE sales DROP COLUMN IF EXISTS year;

-- 3. Update index for daily sales
DROP INDEX IF EXISTS idx_sales_week;
CREATE INDEX IF NOT EXISTS idx_sales_date ON sales(bar_id, sale_date);

-- 4. Verify
SELECT column_name, data_type FROM information_schema.columns WHERE table_name = 'products';
SELECT column_name, data_type FROM information_schema.columns WHERE table_name = 'sales';
