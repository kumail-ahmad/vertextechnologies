import { NextRequest, NextResponse } from 'next/server';
import { getAuthenticatedAdmin } from '@/lib/admin-auth';
import { createAdminSupabase } from '@/lib/supabase/server';
import { InvoiceItem } from '@/lib/types';

export async function POST(req: NextRequest) {
  const admin = await getAuthenticatedAdmin();
  if (!admin) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const body = await req.json();
    const rawItems = (body.items || []) as Array<{
      name: string;
      sku?: string;
      quantity: number;
      unit_price_inr: number;
    }>;

    if (!body.customer_name?.trim() || rawItems.length === 0) {
      return NextResponse.json(
        { error: 'Customer name and at least one item are required.' },
        { status: 400 }
      );
    }

    const items: InvoiceItem[] = rawItems.map((it) => {
      const qty = Math.max(1, Math.floor(Number(it.quantity)));
      const unit = Math.max(0, Math.round(Number(it.unit_price_inr)));
      return {
        name: it.name.trim(),
        sku: it.sku?.trim() || '',
        quantity: qty,
        unit_price_inr: unit,
        total_price_inr: qty * unit,
      };
    });

    const subtotalInr = items.reduce((s, i) => s + i.total_price_inr, 0);
    const discountInr = Math.max(0, Math.round(Number(body.discount_inr || 0)));
    const shippingInr = Math.max(0, Math.round(Number(body.shipping_inr || 0)));
    const totalInr = Math.max(0, subtotalInr - discountInr + shippingInr);
    const taxInr = Math.round(((subtotalInr - discountInr) * 18) / 118);

    const invoiceNumber =
      body.invoice_number?.trim() ||
      `INV-${new Date().toISOString().slice(0, 10).replace(/-/g, '')}-${Math.floor(1000 + Math.random() * 9000)}`;

    const supabase = createAdminSupabase();
    const { data, error } = await supabase
      .from('invoices')
      .insert({
        invoice_number: invoiceNumber,
        customer_name: body.customer_name.trim(),
        customer_email: body.customer_email?.trim() || null,
        customer_phone: body.customer_phone?.trim() || null,
        billing_address: body.billing_address?.trim() || null,
        customer_gstin: body.customer_gstin?.trim() || null,
        items,
        subtotal_inr: subtotalInr,
        discount_inr: discountInr,
        shipping_inr: shippingInr,
        tax_inr: taxInr,
        total_inr: totalInr,
        payment_method: body.payment_method || 'cash',
        payment_status: body.payment_status || 'paid',
        notes: body.notes?.trim() || null,
      })
      .select('*')
      .single();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }

    return NextResponse.json({ invoice: data }, { status: 201 });
  } catch {
    return NextResponse.json({ error: 'Failed to create invoice.' }, { status: 400 });
  }
}
