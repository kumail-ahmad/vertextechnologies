'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import Script from 'next/script';
import { useRouter } from 'next/navigation';
import { Lock, ShieldCheck, ShoppingBag } from 'lucide-react';
import { useCart } from '@/components/providers/CartProvider';
import { useCurrency } from '@/components/providers/CurrencyProvider';
import { formatPrice } from '@/lib/currency';
import { STORE_INFO } from '@/lib/constants';

declare global {
  interface Window {
    Razorpay?: new (options: Record<string, unknown>) => {
      open: () => void;
    };
  }
}

export default function CheckoutPage() {
  const router = useRouter();
  const { items, subtotalInr, shippingInr, totalInr, clearCart } = useCart();
  const { currency } = useCurrency();

  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    address: '',
    city: 'Srinagar',
    state: 'Jammu & Kashmir',
    pincode: '190001',
  });

  const [separateBilling, setSeparateBilling] = useState(false);
  const [billing, setBilling] = useState({
    name: '',
    address: '',
    city: '',
    state: '',
    postalCode: '',
    country: 'United States',
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (items.length === 0) {
    return (
      <div className="mx-auto flex max-w-2xl flex-col items-center justify-center px-4 py-20 text-center">
        <ShoppingBag className="h-12 w-12 text-zinc-300 dark:text-zinc-700" />
        <h1 className="mt-4 text-2xl font-bold text-zinc-900 dark:text-white">
          Your cart is empty
        </h1>
        <p className="mt-2 text-sm text-zinc-500 dark:text-zinc-400">
          Add products before proceeding to checkout.
        </p>
        <Link
          href="/shop"
          className="mt-6 rounded-xl bg-orange-600 px-6 py-3 text-sm font-semibold text-white hover:bg-orange-700"
        >
          Return to Shop
        </Link>
      </div>
    );
  }

  const handleCheckout = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const res = await fetch('/api/checkout/create-order', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customer: form,
          billing: separateBilling ? { separate: true, ...billing } : { separate: false },
          currency,
          items: items.map((i) => ({
            productId: i.product.id,
            quantity: i.quantity,
          })),
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Could not initiate checkout.');
      }

      if (!window.Razorpay) {
        throw new Error('Razorpay SDK failed to load. Please refresh and try again.');
      }

      const rzp = new window.Razorpay({
        key: data.keyId,
        amount: data.amountPaise,
        currency: 'INR',
        name: STORE_INFO.name,
        description: `Order ${data.orderNumber}`,
        order_id: data.razorpayOrderId,
        prefill: {
          name: form.name,
          email: form.email,
          contact: form.phone,
        },
        theme: { color: '#ea580c' },
        handler: async (response: {
          razorpay_order_id: string;
          razorpay_payment_id: string;
          razorpay_signature: string;
        }) => {
          const verifyRes = await fetch('/api/checkout/verify', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              orderId: data.orderId,
              ...response,
            }),
          });
          const verifyData = await verifyRes.json();
          if (!verifyRes.ok) {
            setError(verifyData.error || 'Payment verification failed.');
            setLoading(false);
            return;
          }
          clearCart();
          router.push(`/order-confirmation/${data.orderId}`);
        },
        modal: {
          ondismiss: () => {
            setLoading(false);
          },
        },
      });

      rzp.open();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Checkout error.');
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      <Script src="https://checkout.razorpay.com/v1/checkout.js" strategy="afterInteractive" />

      <h1 className="text-2xl font-bold tracking-tight text-zinc-900 sm:text-3xl dark:text-white">
        Checkout
      </h1>
      <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
        Complete your shipping &amp; billing details and pay securely via Razorpay (settled in INR).
      </p>

      {error && (
        <div className="mt-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-900/60 dark:bg-red-950/50 dark:text-red-300">
          {error}
        </div>
      )}

      <form onSubmit={handleCheckout} className="mt-8 grid gap-8 lg:grid-cols-12">
        <div className="space-y-6 rounded-2xl border border-zinc-200 bg-white p-6 lg:col-span-7 dark:border-zinc-800 dark:bg-zinc-900/50">
          <div>
            <h2 className="text-base font-bold text-zinc-900 dark:text-white">
              Shipping Details
            </h2>

            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs font-semibold text-zinc-700 dark:text-zinc-300">
                  Full Name / Organization
                </label>
                <input
                  required
                  type="text"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="w-full rounded-xl border border-zinc-200 bg-white px-3.5 py-2.5 text-sm focus:border-orange-600 focus:outline-none dark:border-zinc-700 dark:bg-zinc-900"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-zinc-700 dark:text-zinc-300">
                  Email Address
                </label>
                <input
                  required
                  type="email"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  className="w-full rounded-xl border border-zinc-200 bg-white px-3.5 py-2.5 text-sm focus:border-orange-600 focus:outline-none dark:border-zinc-700 dark:bg-zinc-900"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-zinc-700 dark:text-zinc-300">
                  Phone Number
                </label>
                <input
                  required
                  type="tel"
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  className="w-full rounded-xl border border-zinc-200 bg-white px-3.5 py-2.5 text-sm focus:border-orange-600 focus:outline-none dark:border-zinc-700 dark:bg-zinc-900"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs font-semibold text-zinc-700 dark:text-zinc-300">
                  Street Address
                </label>
                <textarea
                  required
                  rows={2}
                  value={form.address}
                  onChange={(e) => setForm({ ...form, address: e.target.value })}
                  className="w-full rounded-xl border border-zinc-200 bg-white px-3.5 py-2.5 text-sm focus:border-orange-600 focus:outline-none dark:border-zinc-700 dark:bg-zinc-900"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-zinc-700 dark:text-zinc-300">
                  City
                </label>
                <input
                  required
                  type="text"
                  value={form.city}
                  onChange={(e) => setForm({ ...form, city: e.target.value })}
                  className="w-full rounded-xl border border-zinc-200 bg-white px-3.5 py-2.5 text-sm focus:border-orange-600 focus:outline-none dark:border-zinc-700 dark:bg-zinc-900"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-zinc-700 dark:text-zinc-300">
                  State / UT
                </label>
                <input
                  required
                  type="text"
                  value={form.state}
                  onChange={(e) => setForm({ ...form, state: e.target.value })}
                  className="w-full rounded-xl border border-zinc-200 bg-white px-3.5 py-2.5 text-sm focus:border-orange-600 focus:outline-none dark:border-zinc-700 dark:bg-zinc-900"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-zinc-700 dark:text-zinc-300">
                  PIN Code
                </label>
                <input
                  required
                  type="text"
                  value={form.pincode}
                  onChange={(e) => setForm({ ...form, pincode: e.target.value })}
                  className="w-full rounded-xl border border-zinc-200 bg-white px-3.5 py-2.5 text-sm focus:border-orange-600 focus:outline-none dark:border-zinc-700 dark:bg-zinc-900"
                />
              </div>
            </div>
          </div>

          {/* Separate US / International Billing Address */}
          <div className="border-t border-zinc-200 pt-5 dark:border-zinc-800">
            <label className="inline-flex cursor-pointer items-center gap-2.5 text-sm font-semibold text-zinc-900 dark:text-white">
              <input
                type="checkbox"
                checked={separateBilling}
                onChange={(e) => setSeparateBilling(e.target.checked)}
                className="h-4 w-4 rounded border-zinc-300 text-orange-600 focus:ring-orange-600"
              />
              Use a separate billing address (US / International)
            </label>

            {separateBilling && (
              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-zinc-700 dark:text-zinc-300">
                    Billing Name / Organization
                  </label>
                  <input
                    required
                    type="text"
                    value={billing.name}
                    onChange={(e) => setBilling({ ...billing, name: e.target.value })}
                    className="w-full rounded-xl border border-zinc-200 bg-white px-3.5 py-2.5 text-sm focus:border-orange-600 focus:outline-none dark:border-zinc-700 dark:bg-zinc-900"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-zinc-700 dark:text-zinc-300">
                    Billing Country
                  </label>
                  <select
                    value={billing.country}
                    onChange={(e) => setBilling({ ...billing, country: e.target.value })}
                    className="w-full rounded-xl border border-zinc-200 bg-white px-3.5 py-2.5 text-sm focus:border-orange-600 focus:outline-none dark:border-zinc-700 dark:bg-zinc-900"
                  >
                    <option value="United States">United States</option>
                    <option value="India">India</option>
                    <option value="United Kingdom">United Kingdom</option>
                    <option value="Canada">Canada</option>
                    <option value="Other">Other</option>
                  </select>
                </div>

                <div className="sm:col-span-2">
                  <label className="mb-1 block text-xs font-semibold text-zinc-700 dark:text-zinc-300">
                    Billing Street Address
                  </label>
                  <textarea
                    required
                    rows={2}
                    value={billing.address}
                    onChange={(e) => setBilling({ ...billing, address: e.target.value })}
                    className="w-full rounded-xl border border-zinc-200 bg-white px-3.5 py-2.5 text-sm focus:border-orange-600 focus:outline-none dark:border-zinc-700 dark:bg-zinc-900"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-zinc-700 dark:text-zinc-300">
                    Billing City
                  </label>
                  <input
                    required
                    type="text"
                    value={billing.city}
                    onChange={(e) => setBilling({ ...billing, city: e.target.value })}
                    className="w-full rounded-xl border border-zinc-200 bg-white px-3.5 py-2.5 text-sm focus:border-orange-600 focus:outline-none dark:border-zinc-700 dark:bg-zinc-900"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-zinc-700 dark:text-zinc-300">
                    Billing State (e.g. CA, NY)
                  </label>
                  <input
                    required
                    type="text"
                    value={billing.state}
                    onChange={(e) => setBilling({ ...billing, state: e.target.value })}
                    className="w-full rounded-xl border border-zinc-200 bg-white px-3.5 py-2.5 text-sm focus:border-orange-600 focus:outline-none dark:border-zinc-700 dark:bg-zinc-900"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-zinc-700 dark:text-zinc-300">
                    ZIP / Postal Code
                  </label>
                  <input
                    required
                    type="text"
                    value={billing.postalCode}
                    onChange={(e) => setBilling({ ...billing, postalCode: e.target.value })}
                    className="w-full rounded-xl border border-zinc-200 bg-white px-3.5 py-2.5 text-sm focus:border-orange-600 focus:outline-none dark:border-zinc-700 dark:bg-zinc-900"
                  />
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Summary */}
        <div className="lg:col-span-5">
          <div className="rounded-2xl border border-zinc-200 bg-stone-50 p-6 dark:border-zinc-800 dark:bg-zinc-900/60">
            <h2 className="text-base font-bold text-zinc-900 dark:text-white">
              Order Summary
            </h2>
            <ul className="mt-4 divide-y divide-zinc-200 text-xs dark:divide-zinc-800">
              {items.map(({ product, quantity }) => (
                <li key={product.id} className="flex justify-between gap-2 py-2.5">
                  <span className="text-zinc-700 dark:text-zinc-300">
                    {product.name} × {quantity}
                  </span>
                  <span className="shrink-0 font-semibold text-zinc-900 dark:text-white">
                    {formatPrice(product.price_inr * quantity, currency)}
                  </span>
                </li>
              ))}
            </ul>

            <div className="mt-4 space-y-2 border-t border-zinc-200 pt-4 text-sm dark:border-zinc-800">
              <div className="flex justify-between text-zinc-600 dark:text-zinc-400">
                <span>Subtotal</span>
                <span>{formatPrice(subtotalInr, currency)}</span>
              </div>
              <div className="flex justify-between text-zinc-600 dark:text-zinc-400">
                <span>Shipping</span>
                <span>{shippingInr === 0 ? 'Free' : formatPrice(shippingInr, currency)}</span>
              </div>
              <div className="flex justify-between pt-2 text-base font-bold text-zinc-900 dark:text-white">
                <span>Total</span>
                <span>{formatPrice(totalInr, currency)}</span>
              </div>
              {currency === 'USD' && (
                <p className="text-[11px] text-zinc-500 dark:text-zinc-400">
                  Viewing in USD — Payment settles in INR ({formatPrice(totalInr, 'INR')}) via Razorpay.
                </p>
              )}
            </div>

            <button
              type="submit"
              disabled={loading}
              className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-orange-600 px-5 py-3.5 text-sm font-semibold text-white transition-colors hover:bg-orange-700 disabled:opacity-50"
            >
              <Lock className="h-4 w-4" />
              {loading ? 'Processing...' : `Pay ${formatPrice(totalInr, 'INR')} with Razorpay`}
            </button>

            <p className="mt-3 flex items-center justify-center gap-1.5 text-[11px] text-zinc-500 dark:text-zinc-400">
              <ShieldCheck className="h-3.5 w-3.5 text-orange-600" />
              Itemized invoice generated automatically on payment
            </p>
          </div>
        </div>
      </form>
    </div>
  );
}
