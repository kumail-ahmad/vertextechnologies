export type Currency = 'INR' | 'USD';

export interface Category {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  sort_order: number;
  is_active: boolean;
  created_at?: string;
}

export interface Product {
  id: string;
  name: string;
  slug: string;
  sku: string;
  brand: string | null;
  category_id: string;
  category_slug?: string;
  category_name?: string;
  description: string;
  specs: Record<string, string> | null;
  price_inr: number;
  compare_at_price_inr: number | null;
  stock: number;
  low_stock_threshold: number;
  image_url: string | null;
  is_active: boolean;
  is_featured: boolean;
  created_at?: string;
}

export interface CartItem {
  product: Product;
  quantity: number;
}

export type PaymentStatus = 'pending' | 'paid' | 'failed' | 'refunded';
export type OrderStatus = 'pending' | 'confirmed' | 'packed' | 'shipped' | 'delivered' | 'cancelled';

export interface Order {
  id: string;
  order_number: string;
  customer_name: string;
  customer_email: string;
  customer_phone: string;
  shipping_address: string;
  city: string;
  state: string;
  pincode: string;
  currency: Currency;
  subtotal_inr: number;
  shipping_inr: number;
  total_inr: number;
  payment_status: PaymentStatus;
  order_status: OrderStatus;
  razorpay_order_id: string | null;
  razorpay_payment_id: string | null;
  created_at: string;
}

export interface OrderItem {
  id: string;
  order_id: string;
  product_id: string;
  product_name: string;
  product_sku: string;
  quantity: number;
  unit_price_inr: number;
  total_price_inr: number;
}

export interface InvoiceItem {
  name: string;
  sku?: string;
  quantity: number;
  unit_price_inr: number;
  total_price_inr: number;
}

export interface Invoice {
  id: string;
  invoice_number: string;
  order_id: string | null;
  customer_name: string;
  customer_email: string | null;
  customer_phone: string | null;
  billing_address: string | null;
  customer_gstin: string | null;
  items: InvoiceItem[];
  subtotal_inr: number;
  discount_inr: number;
  shipping_inr: number;
  tax_inr: number;
  total_inr: number;
  payment_method: string;
  payment_status: 'paid' | 'unpaid' | 'refunded';
  notes: string | null;
  issued_at: string;
}
