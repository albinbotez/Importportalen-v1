export type UserRole = 'superadmin' | 'baradmin';

export interface Bar {
  id: string;
  name: string;
  org_number: string;
  contact_person: string;
  email: string;
  is_active: boolean;
  created_at: string;
}

export interface Product {
  id: string;
  bar_id: string;
  name: string;
  product_type: ProductType;
  alcohol_percentage: number;
  sale_price: number | null;
  purchase_price: number | null;
  country: string;
  created_at: string;
}

export type ProductType = 'brennevin' | 'vin_sterkol' | 'svakol' | 'lettol';

export interface Sale {
  id: string;
  bar_id: string;
  product_id: string;
  sale_date: string;
  liters: number;
  calculated_tax: number;
  created_at: string;
  product?: Product;
}

export interface Profile {
  id: string;
  email: string;
  role: UserRole;
  bar_id: string | null;
  full_name: string;
  created_at: string;
}
