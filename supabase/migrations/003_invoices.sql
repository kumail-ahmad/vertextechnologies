-- Vertex Technologies — Invoices & Auto-Invoice on Paid Orders

CREATE TABLE IF NOT EXISTS public.invoices (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  invoice_number TEXT NOT NULL UNIQUE,
  order_id UUID UNIQUE REFERENCES public.orders(id) ON DELETE SET NULL,
  customer_name TEXT NOT NULL,
  customer_email TEXT,
  customer_phone TEXT,
  billing_address TEXT,
  customer_gstin TEXT,
  items JSONB NOT NULL DEFAULT '[]'::jsonb,
  subtotal_inr INTEGER NOT NULL CHECK (subtotal_inr >= 0),
  discount_inr INTEGER NOT NULL DEFAULT 0 CHECK (discount_inr >= 0),
  shipping_inr INTEGER NOT NULL DEFAULT 0 CHECK (shipping_inr >= 0),
  tax_inr INTEGER NOT NULL DEFAULT 0 CHECK (tax_inr >= 0),
  total_inr INTEGER NOT NULL CHECK (total_inr >= 0),
  payment_method TEXT NOT NULL DEFAULT 'razorpay',
  payment_status TEXT NOT NULL DEFAULT 'paid' CHECK (payment_status IN ('paid', 'unpaid', 'refunded')),
  notes TEXT,
  issued_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_invoices_issued_at ON public.invoices(issued_at DESC);

ALTER TABLE public.invoices ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins manage invoices"
  ON public.invoices FOR ALL
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- Update finalize_paid_order to automatically generate an invoice on every verified purchase
CREATE OR REPLACE FUNCTION public.finalize_paid_order(
  p_order_id UUID,
  p_razorpay_payment_id TEXT,
  p_razorpay_signature TEXT DEFAULT NULL
)
RETURNS BOOLEAN
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  v_already_deducted BOOLEAN;
  v_item RECORD;
  v_order RECORD;
  v_items_json JSONB;
  v_inv_num TEXT;
BEGIN
  SELECT * INTO v_order
  FROM public.orders
  WHERE id = p_order_id
  FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Order not found';
  END IF;

  IF NOT v_order.stock_deducted THEN
    FOR v_item IN
      SELECT product_id, quantity FROM public.order_items WHERE order_id = p_order_id
    LOOP
      UPDATE public.products
      SET stock = GREATEST(0, stock - v_item.quantity),
          updated_at = now()
      WHERE id = v_item.product_id;
    END LOOP;

    UPDATE public.orders
    SET payment_status = 'paid',
        order_status = CASE WHEN order_status = 'pending' THEN 'confirmed' ELSE order_status END,
        razorpay_payment_id = COALESCE(p_razorpay_payment_id, razorpay_payment_id),
        razorpay_signature = COALESCE(p_razorpay_signature, razorpay_signature),
        stock_deducted = true,
        updated_at = now()
    WHERE id = p_order_id;
  END IF;

  -- Auto-generate invoice if one does not already exist for this order
  IF NOT EXISTS (SELECT 1 FROM public.invoices WHERE order_id = p_order_id) THEN
    SELECT COALESCE(
      jsonb_agg(
        jsonb_build_object(
          'name', oi.product_name,
          'sku', oi.product_sku,
          'quantity', oi.quantity,
          'unit_price_inr', oi.unit_price_inr,
          'total_price_inr', oi.total_price_inr
        )
      ),
      '[]'::jsonb
    ) INTO v_items_json
    FROM public.order_items oi
    WHERE oi.order_id = p_order_id;

    v_inv_num := 'INV-' || to_char(now(), 'YYYYMMDD') || '-' || upper(substr(replace(p_order_id::text, '-', ''), 1, 6));

    INSERT INTO public.invoices (
      invoice_number,
      order_id,
      customer_name,
      customer_email,
      customer_phone,
      billing_address,
      items,
      subtotal_inr,
      discount_inr,
      shipping_inr,
      tax_inr,
      total_inr,
      payment_method,
      payment_status,
      issued_at
    ) VALUES (
      v_inv_num,
      p_order_id,
      v_order.customer_name,
      v_order.customer_email,
      v_order.customer_phone,
      v_order.shipping_address || ', ' || v_order.city || ', ' || v_order.state || ' - ' || v_order.pincode,
      v_items_json,
      v_order.subtotal_inr,
      0,
      v_order.shipping_inr,
      ROUND(v_order.subtotal_inr * 18.0 / 118.0),
      v_order.total_inr,
      'razorpay',
      'paid',
      now()
    );
  END IF;

  RETURN true;
END;
$$;
