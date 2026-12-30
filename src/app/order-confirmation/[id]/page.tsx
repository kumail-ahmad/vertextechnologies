import React from 'react';
import Link from 'next/link';
import { CheckCircle2, ArrowRight } from 'lucide-react';
import { createAdminSupabase, isSupabaseConfigured } from '@/lib/supabase/server';
import { formatPrice } from '@/lib/currency';
import { STORE_INFO } from '@/lib/constants';
import { PrintInvoiceButton } from '@/components/PrintInvoiceButton';

export default async function OrderConfirmationPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  let order: {
    id: string;
    order_number: string;
    customer_name: string;
    customer_email: string;
    customer_phone: string;
    shipping_address: string;
    city: string;
    state: string;
    pincode: string;
    billing_name: string | null;
    billing_address: string | null;
    billing_city: string | null;
    billing_state: string | null;
    billing_postal_code: string | null;
    billing_country: string | null;
    subtotal_inr: number;
    shipping_inr: number;
    total_inr: number;
    payment_status: string;
    order_status: string;
    razorpay_payment_id: string | null;
    created_at: string;
  } | null = null;

  let items: Array<{
    id: string;
    product_name: string;
    product_sku: string;
    quantity: number;
    unit_price_inr: number;
    total_price_inr: number;
  }> = [];

  let invoiceNumber: string | null = null;

  if (isSupabaseConfigured()) {
    try {
      const supabase = createAdminSupabase();
      const [{ data: orderData }, { data: itemData }, { data: invData }] =
        await Promise.all([
          supabase.from('orders').select('*').eq('id', id).single(),
          supabase.from('order_items').select('*').eq('order_id', id),
          supabase
            .from('invoices')
            .select('invoice_number')
            .eq('order_id', id)
            .maybeSingle(),
        ]);

      order = orderData;
      items = itemData || [];
      invoiceNumber = invData?.invoice_number || null;
    } catch {
      order = null;
    }
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
      {/* Screen-only confirmation header */}
      <div className="text-center print:hidden">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-50 text-emerald-600 dark:bg-emerald-950/60 dark:text-emerald-400">
          <CheckCircle2 className="h-8 w-8" />
        </div>
        <h1 className="mt-4 text-2xl font-extrabold text-zinc-900 sm:text-3xl dark:text-white">
          Order Confirmed
        </h1>
        <p className="mt-1.5 text-sm text-zinc-600 dark:text-zinc-300">
          Your itemized tax invoice is ready below.
        </p>
        <div className="mt-4 flex justify-center gap-3">
          <PrintInvoiceButton />
          <Link
            href="/shop"
            className="inline-flex items-center gap-2 rounded-xl border border-zinc-200 px-4 py-2 text-xs font-semibold text-zinc-700 hover:bg-zinc-50 dark:border-zinc-700 dark:text-zinc-200"
          >
            Continue Shopping <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>

      {/* Itemized Invoice Document */}
      {order ? (
        <div className="mt-8 rounded-2xl border border-zinc-200 bg-white p-8 text-zinc-900 shadow-xs print:mt-0 print:border-0 print:p-0 print:shadow-none">
          <div className="flex flex-wrap items-start justify-between gap-4 border-b border-zinc-200 pb-6">
            <div>
              <h2 className="text-xl font-extrabold tracking-tight">{STORE_INFO.name}</h2>
              <p className="mt-1 text-xs text-zinc-600">{STORE_INFO.address}</p>
              <p className="text-xs text-zinc-600">
                Phone: {STORE_INFO.phone} • Email: {STORE_INFO.email}
              </p>
              <p className="text-xs text-zinc-500">GSTIN: {STORE_INFO.gstin}</p>
            </div>
            <div className="text-right">
              <span className="inline-block rounded bg-orange-600 px-2.5 py-1 text-[11px] font-bold uppercase tracking-wider text-white">
                Itemized Tax Invoice
              </span>
              <p className="mt-2 font-mono text-sm font-bold">
                {invoiceNumber || order.order_number}
              </p>
              <p className="text-xs text-zinc-500">Order: {order.order_number}</p>
              <p className="text-xs text-zinc-500">
                Date: {new Date(order.created_at).toLocaleDateString('en-IN')}
              </p>
              <p className="mt-1 text-xs font-semibold capitalize text-emerald-700">
                Payment: {order.payment_status}
              </p>
              {order.razorpay_payment_id && (
                <p className="font-mono text-[11px] text-zinc-500">
                  Ref: {order.razorpay_payment_id}
                </p>
              )}
            </div>
          </div>

          {/* Billing & Shipping */}
          <div className="mt-6 grid gap-6 text-xs sm:grid-cols-2">
            <div>
              <p className="font-bold uppercase tracking-wider text-zinc-500">
                Billed To
              </p>
              <p className="mt-1 text-sm font-bold">
                {order.billing_name || order.customer_name}
              </p>
              <p className="text-zinc-600">
                {order.billing_address || order.shipping_address}
              </p>
              <p className="text-zinc-600">
                {order.billing_city || order.city}, {order.billing_state || order.state}{' '}
                {order.billing_postal_code || order.pincode}
              </p>
              <p className="text-zinc-600">{order.billing_country || 'India'}</p>
              <p className="mt-1 text-zinc-500">{order.customer_email}</p>
            </div>

            <div>
              <p className="font-bold uppercase tracking-wider text-zinc-500">
                Shipped To
              </p>
              <p className="mt-1 text-sm font-bold">{order.customer_name}</p>
              <p className="text-zinc-600">{order.shipping_address}</p>
              <p className="text-zinc-600">
                {order.city}, {order.state} - {order.pincode}
              </p>
              <p className="text-zinc-600">India</p>
              <p className="mt-1 text-zinc-500">Phone: {order.customer_phone}</p>
            </div>
          </div>

          {/* Itemized Line Items */}
          <div className="mt-6 overflow-x-auto">
            <table className="w-full border-collapse text-left text-xs">
              <thead>
                <tr className="border-y border-zinc-200 bg-zinc-50 text-zinc-600">
                  <th className="py-2.5 pl-3 font-semibold">#</th>
                  <th className="py-2.5 font-semibold">Item Description</th>
                  <th className="py-2.5 font-semibold">SKU</th>
                  <th className="py-2.5 text-right font-semibold">Qty</th>
                  <th className="py-2.5 text-right font-semibold">Unit Price</th>
                  <th className="py-2.5 pr-3 text-right font-semibold">Total</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100">
                {items.map((item, idx) => (
                  <tr key={item.id}>
                    <td className="py-3 pl-3 text-zinc-500">{idx + 1}</td>
                    <td className="py-3 font-medium">{item.product_name}</td>
                    <td className="py-3 font-mono text-zinc-500">{item.product_sku}</td>
                    <td className="py-3 text-right">{item.quantity}</td>
                    <td className="py-3 text-right">
                      {formatPrice(item.unit_price_inr, 'INR')}
                    </td>
                    <td className="py-3 pr-3 text-right font-semibold">
                      {formatPrice(item.total_price_inr, 'INR')}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Totals */}
          <div className="mt-6 flex justify-end">
            <div className="w-full max-w-xs space-y-1.5 text-xs">
              <div className="flex justify-between text-zinc-600">
                <span>Subtotal</span>
                <span>{formatPrice(order.subtotal_inr, 'INR')}</span>
              </div>
              <div className="flex justify-between text-zinc-600">
                <span>Shipping</span>
                <span>
                  {order.shipping_inr === 0
                    ? 'Free'
                    : formatPrice(order.shipping_inr, 'INR')}
                </span>
              </div>
              <div className="flex justify-between text-zinc-500">
                <span>Incl. GST (18%)</span>
                <span>
                  {formatPrice(Math.round((order.subtotal_inr * 18) / 118), 'INR')}
                </span>
              </div>
              <div className="flex justify-between border-t border-zinc-200 pt-2 text-base font-extrabold">
                <span>Total Paid (INR)</span>
                <span>{formatPrice(order.total_inr, 'INR')}</span>
              </div>
            </div>
          </div>
        </div>
      ) : (
        <p className="mt-6 text-center text-xs text-zinc-500">Order ID: {id}</p>
      )}
    </div>
  );
}
