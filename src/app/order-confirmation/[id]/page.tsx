import React from 'react';
import Link from 'next/link';
import { CheckCircle2, ArrowRight } from 'lucide-react';
import { createAdminSupabase, isSupabaseConfigured } from '@/lib/supabase/server';
import { formatPrice } from '@/lib/currency';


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
    total_inr: number;
    payment_status: string;
    order_status: string;
    razorpay_payment_id: string | null;
  } | null = null;

  if (isSupabaseConfigured()) {
    try {
      const supabase = createAdminSupabase();
      const { data } = await supabase
        .from('orders')
        .select('id, order_number, customer_name, customer_email, total_inr, payment_status, order_status, razorpay_payment_id')
        .eq('id', id)
        .single();
      order = data;
    } catch {
      order = null;
    }
  }

  return (
    <div className="mx-auto max-w-2xl px-4 py-16 text-center sm:px-6">
      <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-50 text-emerald-600 dark:bg-emerald-950/60 dark:text-emerald-400">
        <CheckCircle2 className="h-9 w-9" />
      </div>

      <h1 className="mt-5 text-2xl font-extrabold text-slate-900 sm:text-3xl dark:text-white">
        Order Confirmed!
      </h1>
      <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
        Thank you for shopping with Vertex Technologies, Sonwar, Srinagar.
      </p>

      {order ? (
        <div className="mt-8 rounded-2xl border border-slate-200 bg-slate-50 p-6 text-left text-sm dark:border-slate-800 dark:bg-slate-900/60">
          <div className="flex justify-between py-1.5">
            <span className="text-slate-500">Order Number</span>
            <span className="font-mono font-bold">{order.order_number}</span>
          </div>
          <div className="flex justify-between py-1.5">
            <span className="text-slate-500">Customer</span>
            <span className="font-semibold">{order.customer_name}</span>
          </div>
          <div className="flex justify-between py-1.5">
            <span className="text-slate-500">Payment Status</span>
            <span className="font-semibold capitalize text-emerald-600">{order.payment_status}</span>
          </div>
          {order.razorpay_payment_id && (
            <div className="flex justify-between py-1.5">
              <span className="text-slate-500">Razorpay Payment ID</span>
              <span className="font-mono text-xs">{order.razorpay_payment_id}</span>
            </div>
          )}
          <div className="mt-2 flex justify-between border-t border-slate-200 pt-3 font-bold dark:border-slate-800">
            <span>Total Paid</span>
            <span>{formatPrice(order.total_inr, 'INR')}</span>
          </div>
        </div>
      ) : (
        <p className="mt-4 text-xs text-slate-500">Order ID: {id}</p>
      )}

      <Link
        href="/shop"
        className="mt-8 inline-flex items-center gap-2 rounded-xl bg-blue-600 px-6 py-3 text-sm font-semibold text-white hover:bg-blue-700"
      >
        Continue Shopping <ArrowRight className="h-4 w-4" />
      </Link>
    </div>
  );
}
