import React from 'react';
import Link from 'next/link';
import { notFound, redirect } from 'next/navigation';
import { ArrowLeft } from 'lucide-react';
import { getAuthenticatedAdmin } from '@/lib/admin-auth';
import { createAdminSupabase } from '@/lib/supabase/server';
import { formatPrice } from '@/lib/currency';
import { STORE_INFO } from '@/lib/constants';
import { Invoice } from '@/lib/types';
import { PrintInvoiceButton } from '@/components/PrintInvoiceButton';

export default async function AdminInvoiceViewPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const admin = await getAuthenticatedAdmin();
  if (!admin) {
    redirect('/admin/login');
  }

  const { id } = await params;
  const supabase = createAdminSupabase();
  const { data } = await supabase
    .from('invoices')
    .select('*')
    .eq('id', id)
    .single();

  if (!data) {
    notFound();
  }

  const invoice = data as Invoice;

  return (
    <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6">
      {/* Screen-only toolbar */}
      <div className="mb-6 flex items-center justify-between print:hidden">
        <Link
          href="/admin"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-zinc-600 hover:text-orange-600 dark:text-zinc-300"
        >
          <ArrowLeft className="h-4 w-4" /> Back to Admin
        </Link>
        <PrintInvoiceButton />
      </div>

      {/* Printable Invoice */}
      <div className="rounded-2xl border border-zinc-200 bg-white p-8 text-zinc-900 shadow-xs print:border-0 print:p-0 print:shadow-none">
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-zinc-200 pb-6">
          <div>
            <h1 className="text-xl font-extrabold tracking-tight">{STORE_INFO.name}</h1>
            <p className="mt-1 text-xs text-zinc-600">{STORE_INFO.address}</p>
            <p className="text-xs text-zinc-600">
              Phone: {STORE_INFO.phone} • Email: {STORE_INFO.email}
            </p>
            <p className="text-xs text-zinc-500">GSTIN: {STORE_INFO.gstin}</p>
          </div>
          <div className="text-right">
            <span className="inline-block rounded bg-orange-600 px-2.5 py-1 text-[11px] font-bold uppercase tracking-wider text-white">
              Tax Invoice
            </span>
            <p className="mt-2 font-mono text-sm font-bold">{invoice.invoice_number}</p>
            <p className="text-xs text-zinc-500">
              Date: {new Date(invoice.issued_at).toLocaleDateString('en-IN')}
            </p>
            <p className="mt-1 text-xs font-semibold uppercase">
              Status: {invoice.payment_status} ({invoice.payment_method})
            </p>
          </div>
        </div>

        {/* Bill To */}
        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider text-zinc-500">
              Billed To
            </p>
            <p className="mt-1 text-sm font-bold">{invoice.customer_name}</p>
            {invoice.billing_address && (
              <p className="text-xs text-zinc-600">{invoice.billing_address}</p>
            )}
            {invoice.customer_phone && (
              <p className="text-xs text-zinc-600">Phone: {invoice.customer_phone}</p>
            )}
            {invoice.customer_email && (
              <p className="text-xs text-zinc-600">Email: {invoice.customer_email}</p>
            )}
            {invoice.customer_gstin && (
              <p className="text-xs text-zinc-600">GSTIN: {invoice.customer_gstin}</p>
            )}
          </div>
        </div>

        {/* Items Table */}
        <div className="mt-6 overflow-x-auto">
          <table className="w-full border-collapse text-left text-xs">
            <thead>
              <tr className="border-y border-zinc-200 bg-zinc-50 text-zinc-600">
                <th className="py-2.5 pl-3 font-semibold">#</th>
                <th className="py-2.5 font-semibold">Item</th>
                <th className="py-2.5 font-semibold">SKU</th>
                <th className="py-2.5 text-right font-semibold">Qty</th>
                <th className="py-2.5 text-right font-semibold">Rate</th>
                <th className="py-2.5 pr-3 text-right font-semibold">Amount</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100">
              {(invoice.items || []).map((item, idx) => (
                <tr key={idx}>
                  <td className="py-3 pl-3 text-zinc-500">{idx + 1}</td>
                  <td className="py-3 font-medium">{item.name}</td>
                  <td className="py-3 font-mono text-zinc-500">{item.sku || '—'}</td>
                  <td className="py-3 text-right">{item.quantity}</td>
                  <td className="py-3 text-right">{formatPrice(item.unit_price_inr, 'INR')}</td>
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
              <span>{formatPrice(invoice.subtotal_inr, 'INR')}</span>
            </div>
            {invoice.discount_inr > 0 && (
              <div className="flex justify-between text-emerald-700">
                <span>Discount</span>
                <span>-{formatPrice(invoice.discount_inr, 'INR')}</span>
              </div>
            )}
            <div className="flex justify-between text-zinc-600">
              <span>Shipping</span>
              <span>{invoice.shipping_inr === 0 ? 'Free' : formatPrice(invoice.shipping_inr, 'INR')}</span>
            </div>
            <div className="flex justify-between text-zinc-500">
              <span>Incl. GST (18%)</span>
              <span>{formatPrice(invoice.tax_inr, 'INR')}</span>
            </div>
            <div className="flex justify-between border-t border-zinc-200 pt-2 text-base font-extrabold">
              <span>Total</span>
              <span>{formatPrice(invoice.total_inr, 'INR')}</span>
            </div>
          </div>
        </div>

        {invoice.notes && (
          <div className="mt-6 border-t border-zinc-100 pt-4 text-xs text-zinc-500">
            <strong>Notes:</strong> {invoice.notes}
          </div>
        )}
      </div>
    </div>
  );
}
