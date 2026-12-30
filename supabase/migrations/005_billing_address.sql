-- Add separate billing address support to orders and update finalize_paid_order to use it in invoices

ALTER TABLE public.orders
  ADD COLUMN IF NOT EXISTS billing_name TEXT,
  ADD COLUMN IF NOT EXISTS billing_address TEXT,
  ADD COLUMN IF NOT EXISTS billing_city TEXT,
  ADD COLUMN IF NOT EXISTS billing_state TEXT,
  ADD COLUMN IF NOT EXISTS billing_postal_code TEXT,
  ADD COLUMN IF NOT EXISTS billing_country TEXT DEFAULT 'India';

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
  v_item RECORD;
  v_order RECORD;
  v_items_json JSONB;
  v_inv_num TEXT;
  v_billing TEXT;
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

    IF v_order.billing_address IS NOT NULL AND length(trim(v_order.billing_address)) > 0 THEN
      v_billing := COALESCE(v_order.billing_name || ', ', '') || v_order.billing_address || ', ' || COALESCE(v_order.billing_city, '') || ', ' || COALESCE(v_order.billing_state, '') || ' ' || COALESCE(v_order.billing_postal_code, '') || ', ' || COALESCE(v_order.billing_country, 'United States');
    ELSE
      v_billing := v_order.shipping_address || ', ' || v_order.city || ', ' || v_order.state || ' - ' || v_order.pincode || ', India';
    END IF;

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
      COALESCE(NULLIF(trim(v_order.billing_name), ''), v_order.customer_name),
      v_order.customer_email,
      v_order.customer_phone,
      v_billing,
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
