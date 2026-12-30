import { NextRequest, NextResponse } from 'next/server';
import { createAdminSupabase, isSupabaseConfigured } from '@/lib/supabase/server';
import {
  calculateOrderTotals,
  getRazorpayInstance,
  isRazorpayConfigured,
} from '@/lib/razorpay';

interface CreateOrderBody {
  customer: {
    name: string;
    email: string;
    phone: string;
    address: string;
    city: string;
    state: string;
    pincode: string;
  };
  billing?: {
    separate: boolean;
    name?: string;
    address?: string;
    city?: string;
    state?: string;
    postalCode?: string;
    country?: string;
  };
  items: Array<{ productId: string; quantity: number }>;
  currency?: 'INR' | 'USD';
}

export async function POST(req: NextRequest) {
  try {
    if (!isSupabaseConfigured()) {
      return NextResponse.json(
        { error: 'Supabase is not configured yet. Add Supabase keys to .env.local.' },
        { status: 503 }
      );
    }

    if (!isRazorpayConfigured()) {
      return NextResponse.json(
        { error: 'Razorpay keys are not configured yet. Add RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET to .env.local.' },
        { status: 503 }
      );
    }

    const body = (await req.json()) as CreateOrderBody;
    const { customer, billing, items, currency = 'INR' } = body;

    if (
      !customer?.name?.trim() ||
      !customer?.email?.trim() ||
      !customer?.phone?.trim() ||
      !customer?.address?.trim() ||
      !customer?.city?.trim() ||
      !customer?.state?.trim() ||
      !customer?.pincode?.trim()
    ) {
      return NextResponse.json(
        { error: 'All shipping fields are required.' },
        { status: 400 }
      );
    }

    if (
      billing?.separate &&
      (!billing.address?.trim() ||
        !billing.city?.trim() ||
        !billing.state?.trim() ||
        !billing.postalCode?.trim())
    ) {
      return NextResponse.json(
        { error: 'All separate billing address fields are required.' },
        { status: 400 }
      );
    }

    if (!Array.isArray(items) || items.length === 0) {
      return NextResponse.json({ error: 'Cart is empty.' }, { status: 400 });
    }

    const supabase = createAdminSupabase();
    const productIds = items.map((i) => i.productId);

    const { data: dbProducts, error: prodError } = await supabase
      .from('products')
      .select('id, name, sku, price_inr, stock, is_active')
      .in('id', productIds);

    if (prodError || !dbProducts) {
      return NextResponse.json(
        { error: 'Failed to load products from database.' },
        { status: 500 }
      );
    }

    const productMap = new Map(dbProducts.map((p) => [p.id, p]));
    const validatedItems: Array<{
      productId: string;
      name: string;
      sku: string;
      quantity: number;
      unitPriceInr: number;
      totalPriceInr: number;
    }> = [];

    for (const reqItem of items) {
      const qty = Math.floor(Number(reqItem.quantity));
      if (!Number.isFinite(qty) || qty <= 0) {
        return NextResponse.json({ error: 'Invalid item quantity.' }, { status: 400 });
      }
      const dbProd = productMap.get(reqItem.productId);
      if (!dbProd || !dbProd.is_active) {
        return NextResponse.json(
          { error: 'One or more products are no longer available.' },
          { status: 400 }
        );
      }
      if (dbProd.stock < qty) {
        return NextResponse.json(
          { error: `Insufficient stock for ${dbProd.name} (${dbProd.stock} left).` },
          { status: 400 }
        );
      }
      validatedItems.push({
        productId: dbProd.id,
        name: dbProd.name,
        sku: dbProd.sku,
        quantity: qty,
        unitPriceInr: dbProd.price_inr,
        totalPriceInr: dbProd.price_inr * qty,
      });
    }

    const { subtotalInr, shippingInr, totalInr } = calculateOrderTotals(validatedItems);
    const orderNumber = `VT-${Date.now().toString().slice(-6)}-${Math.floor(100 + Math.random() * 900)}`;

    const razorpay = getRazorpayInstance();
    const rzpOrder = await razorpay.orders.create({
      amount: totalInr * 100, // paise (always INR)
      currency: 'INR',
      receipt: orderNumber,
      notes: {
        customer_email: customer.email,
        display_currency: currency,
        billing_country: billing?.separate ? billing.country || 'United States' : 'India',
      },
    });

    const { data: orderRow, error: orderError } = await supabase
      .from('orders')
      .insert({
        order_number: orderNumber,
        customer_name: customer.name.trim(),
        customer_email: customer.email.trim(),
        customer_phone: customer.phone.trim(),
        shipping_address: customer.address.trim(),
        city: customer.city.trim(),
        state: customer.state.trim(),
        pincode: customer.pincode.trim(),
        billing_name: billing?.separate ? (billing.name?.trim() || customer.name.trim()) : customer.name.trim(),
        billing_address: billing?.separate ? billing.address?.trim() : customer.address.trim(),
        billing_city: billing?.separate ? billing.city?.trim() : customer.city.trim(),
        billing_state: billing?.separate ? billing.state?.trim() : customer.state.trim(),
        billing_postal_code: billing?.separate ? billing.postalCode?.trim() : customer.pincode.trim(),
        billing_country: billing?.separate ? (billing.country || 'United States') : 'India',
        currency,
        subtotal_inr: subtotalInr,
        shipping_inr: shippingInr,
        total_inr: totalInr,
        payment_status: 'pending',
        order_status: 'pending',
        razorpay_order_id: rzpOrder.id,
        stock_deducted: false,
      })
      .select('id, order_number')
      .single();

    if (orderError || !orderRow) {
      return NextResponse.json(
        { error: 'Failed to save order.' },
        { status: 500 }
      );
    }

    const { error: itemsError } = await supabase.from('order_items').insert(
      validatedItems.map((vi) => ({
        order_id: orderRow.id,
        product_id: vi.productId,
        product_name: vi.name,
        product_sku: vi.sku,
        quantity: vi.quantity,
        unit_price_inr: vi.unitPriceInr,
        total_price_inr: vi.totalPriceInr,
      }))
    );

    if (itemsError) {
      return NextResponse.json(
        { error: 'Failed to save order items.' },
        { status: 500 }
      );
    }

    return NextResponse.json({
      orderId: orderRow.id,
      orderNumber: orderRow.order_number,
      razorpayOrderId: rzpOrder.id,
      amountPaise: rzpOrder.amount,
      currency: 'INR',
      keyId: process.env.RAZORPAY_KEY_ID,
    });
  } catch (err) {
    console.error('create-order error:', err);
    return NextResponse.json(
      { error: 'Internal server error creating order.' },
      { status: 500 }
    );
  }
}
