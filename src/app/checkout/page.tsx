'use client';

import React, { useRef, useState } from 'react';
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
      on: (event: string, handler: (resp: { error?: { description?: string } }) => void) => void;
    };
  }
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PIN_RE = /^\d{6}$/;

export default function CheckoutPage() {
  const router = useRouter();
  const { items, subtotalInr, shippingInr, totalInr, clearCart } = useCart();
  const { currency } = useCurrency();
  const submittingRef = useRef(false);

  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    address: '',
    city: 'Srinagar',
    state: 'Jammu & Kashmir',
    pincode: '',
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

  const validateForm = (): string | null => {
    if (!form.name.trim()) return 'Please enter your full name or organization.';
    if (!EMAIL_RE.test(form.email.trim())) return 'Please enter a valid email address.';
    const digits = form.phone.replace(/\D/g, '');
    if (digits.length < 10 || digits.length > 15) {
      return 'Please enter a valid phone number (10–15 digits).';
    }
    if (!form.address.trim()) return 'Please enter your shipping street address.';
    if (!form.city.trim() || !form.state.trim()) {
      return 'Please enter your shipping city and state.';
    }
    if (!PIN_RE.test(form.pincode.trim())) {
      return 'Please enter a valid 6-digit Indian PIN code for shipping.';
    }
    if (separateBilling) {
      if (
        !billing.name.trim() ||
        !billing.address.trim() ||
        !billing.city.trim() ||
        !billing.state.trim() ||
        !billing.postalCode.trim()
      ) {
        return 'Please complete all separate billing address fields.';
      }
    }
    for (const item of items) {
      if (item.quantity <= 0 || item.quantity > item.product.stock) {
        return `Invalid quantity for ${item.product.name}.`;
      }
    }
    return null;
  };

  const handleCheckout = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submittingRef.current) return;

    const validationError = validateForm();
    if (validationError) {
      setError(validationError);
      return;
    }

    setError(null);
    setLoading(true);
    submittingRef.current = true;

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
        throw new Error('Payment gateway script is still loading. Please try again in a moment.');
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
          try {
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
              submittingRef.current = false;
              return;
            }
            clearCart();
            router.push(`/order-confirmation/${data.orderId}`);
          } catch {
            setError('Network error verifying payment. Please contact support.');
            setLoading(false);
            submittingRef.current = false;
          }
        },
        modal: {
          ondismiss: () => {
            setLoading(false);
            submittingRef.current = false;
          },
        },
      });

      rzp.on('payment.failed', (resp) => {
        setError(
          resp?.error?.description || 'Payment failed or was cancelled. No amount was charged.'
        );
        setLoading(false);
        submittingRef.current = false;
      });

      rzp.open();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Checkout error.');
      setLoading(false);
      submittingRef.current = false;
    }
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      <Script src="https://checkout.razorpay.com/v1/checkout.js" strategy="afterInteractive" />

      <h1 className="text-2xl font-bold tracking-tight text-zinc-900 sm:text-3xl dark:text-white">
        Checkout
      </h1>
      <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
        Physical shipping is available within India only. Separate US/international billing addresses are supported for invoicing.
      </p>

      {error && (
        <div
          role="alert"
          className="mt-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-900/60 dark:bg-red-950/50 dark:text-red-300"
        >
          {error}
        </div>
      )}

      <form onSubmit={handleCheckout} noValidate className="mt-8 grid gap-8 lg:grid-cols-12">
        <div className="space-y-6 rounded-2xl border border-zinc-200 bg-white p-6 lg:col-span-7 dark:border-zinc-800 dark:bg-zinc-900/50">
          <div>
            <h2 className="text-base font-bold text-zinc-900 dark:text-white">
              Shipping Details (India Only)
            </h2>

            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label htmlFor="ship-name" className="mb-1 block text-xs font-semibold text-zinc-700 dark:text-zinc-300">
                  Full Name / Organization *
                </label>
                <input
                  id="ship-name"
                  required
                  type="text"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="w-full rounded-xl border border-zinc-200 bg-white px-3.5 py-2.5 text-sm focus:border-orange-600 focus:outline-none dark:border-zinc-700 dark:bg-zinc-900"
                />
              </div>

              <div>
                <label htmlFor="ship-email" className="mb-1 block text-xs font-semibold text-zinc-700 dark:text-zinc-300">
                  Email Address *
                </label>
                <input
                  id="ship-email"
                  required
                  type="email"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  className="w-full rounded-xl border border-zinc-200 bg-white px-3.5 py-2.5 text-sm focus:border-orange-600 focus:outline-none dark:border-zinc-700 dark:bg-zinc-900"
                />
              </div>

              <div>
                <label htmlFor="ship-phone" className="mb-1 block text-xs font-semibold text-zinc-700 dark:text-zinc-300">
                  Phone Number *
                </label>
                <input
                  id="ship-phone"
                  required
                  type="tel"
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  placeholder="+91 98765 43210"
                  className="w-full rounded-xl border border-zinc-200 bg-white px-3.5 py-2.5 text-sm focus:border-orange-600 focus:outline-none dark:border-zinc-700 dark:bg-zinc-900"
                />
              </div>

              <div className="sm:col-span-2">
                <label htmlFor="ship-address" className="mb-1 block text-xs font-semibold text-zinc-700 dark:text-zinc-300">
                  Street Address *
                </label>
                <textarea
                  id="ship-address"
                  required
                  rows={2}
                  value={form.address}
                  onChange={(e) => setForm({ ...form, address: e.target.value })}
                  className="w-full rounded-xl border border-zinc-200 bg-white px-3.5 py-2.5 text-sm focus:border-orange-600 focus:outline-none dark:border-zinc-700 dark:bg-zinc-900"
                />
              </div>

              <div>
                <label htmlFor="ship-city" className="mb-1 block text-xs font-semibold text-zinc-700 dark:text-zinc-300">
                  City *
                </label>
                <input
                  id="ship-city"
                  required
                  type="text"
                  value={form.city}
                  onChange={(e) => setForm({ ...form, city: e.target.value })}
                  className="w-full rounded-xl border border-zinc-200 bg-white px-3.5 py-2.5 text-sm focus:border-orange-600 focus:outline-none dark:border-zinc-700 dark:bg-zinc-900"
                />
              </div>

              <div>
                <label htmlFor="ship-state" className="mb-1 block text-xs font-semibold text-zinc-700 dark:text-zinc-300">
                  State / UT *
                </label>
                <input
                  id="ship-state"
                  required
                  type="text"
                  value={form.state}
                  onChange={(e) => setForm({ ...form, state: e.target.value })}
                  className="w-full rounded-xl border border-zinc-200 bg-white px-3.5 py-2.5 text-sm focus:border-orange-600 focus:outline-none dark:border-zinc-700 dark:bg-zinc-900"
                />
              </div>

              <div>
                <label htmlFor="ship-pincode" className="mb-1 block text-xs font-semibold text-zinc-700 dark:text-zinc-300">
                  6-Digit Indian PIN Code *
                </label>
                <input
                  id="ship-pincode"
                  required
                  type="text"
                  inputMode="numeric"
                  maxLength={6}
                  value={form.pincode}
                  onChange={(e) => setForm({ ...form, pincode: e.target.value.replace(/\D/g, '').slice(0, 6) })}
                  placeholder="e.g. 190001"
                  className="w-full rounded-xl border border-zinc-200 bg-white px-3.5 py-2.5 text-sm focus:border-orange-600 focus:outline-none dark:border-zinc-700 dark:bg-zinc-900"
                />
              </div>
            </div>
          </div>

          {/* Separate US / International Billing Address */}
          <div className="border-t border-zinc-200 pt-5 dark:border-zinc-800">
            <label htmlFor="separate-billing" className="inline-flex cursor-pointer items-center gap-2.5 text-sm font-semibold text-zinc-900 dark:text-white">
              <input
                id="separate-billing"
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
                  <label htmlFor="bill-name" className="mb-1 block text-xs font-semibold text-zinc-700 dark:text-zinc-300">
                    Billing Name / Organization *
                  </label>
                  <input
                    id="bill-name"
                    required
                    type="text"
                    value={billing.name}
                    onChange={(e) => setBilling({ ...billing, name: e.target.value })}
                    className="w-full rounded-xl border border-zinc-200 bg-white px-3.5 py-2.5 text-sm focus:border-orange-600 focus:outline-none dark:border-zinc-700 dark:bg-zinc-900"
                  />
                </div>

                <div>
                  <label htmlFor="bill-country" className="mb-1 block text-xs font-semibold text-zinc-700 dark:text-zinc-300">
                    Billing Country *
                  </label>
                  <select
                    id="bill-country"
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
                  <label htmlFor="bill-address" className="mb-1 block text-xs font-semibold text-zinc-700 dark:text-zinc-300">
                    Billing Street Address *
                  </label>
                  <textarea
                    id="bill-address"
                    required
                    rows={2}
                    value={billing.address}
                    onChange={(e) => setBilling({ ...billing, address: e.target.value })}
                    className="w-full rounded-xl border border-zinc-200 bg-white px-3.5 py-2.5 text-sm focus:border-orange-600 focus:outline-none dark:border-zinc-700 dark:bg-zinc-900"
                  />
                </div>

                <div>
                  <label htmlFor="bill-city" className="mb-1 block text-xs font-semibold text-zinc-700 dark:text-zinc-300">
                    Billing City *
                  </label>
                  <input
                    id="bill-city"
                    required
                    type="text"
                    value={billing.city}
                    onChange={(e) => setBilling({ ...billing, city: e.target.value })}
                    className="w-full rounded-xl border border-zinc-200 bg-white px-3.5 py-2.5 text-sm focus:border-orange-600 focus:outline-none dark:border-zinc-700 dark:bg-zinc-900"
                  />
                </div>

                <div>
                  <label htmlFor="bill-state" className="mb-1 block text-xs font-semibold text-zinc-700 dark:text-zinc-300">
                    Billing State (e.g. CA, NY) *
                  </label>
                  <input
                    id="bill-state"
                    required
                    type="text"
                    value={billing.state}
                    onChange={(e) => setBilling({ ...billing, state: e.target.value })}
                    className="w-full rounded-xl border border-zinc-200 bg-white px-3.5 py-2.5 text-sm focus:border-orange-600 focus:outline-none dark:border-zinc-700 dark:bg-zinc-900"
                  />
                </div>

                <div>
                  <label htmlFor="bill-postal" className="mb-1 block text-xs font-semibold text-zinc-700 dark:text-zinc-300">
                    ZIP / Postal Code *
                  </label>
                  <input
                    id="bill-postal"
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
                <span>Total (INR)</span>
                <span>{formatPrice(totalInr, 'INR')}</span>
              </div>
              {currency === 'USD' && (
                <p className="text-[11px] text-zinc-500 dark:text-zinc-400">
                  Informational USD estimate: {formatPrice(totalInr, 'USD')}. Payment is charged in INR ({formatPrice(totalInr, 'INR')}).
                </p>
              )}
            </div>

            <button
              type="submit"
              disabled={loading}
              className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-orange-600 px-5 py-3.5 text-sm font-semibold text-white transition-colors hover:bg-orange-700 disabled:opacity-50"
            >
              <Lock className="h-4 w-4" />
              {loading ? 'Processing...' : `Pay ${formatPrice(totalInr, 'INR')}`}
            </button>

            <p className="mt-3 flex items-center justify-center gap-1.5 text-[11px] text-zinc-500 dark:text-zinc-400">
              <ShieldCheck className="h-3.5 w-3.5 text-orange-600" />
              Itemized invoice generated after payment verification
            </p>

            <p className="mt-3 text-center text-[11px] leading-relaxed text-zinc-500 dark:text-zinc-400">
              By placing this order, you agree to our{' '}
              <Link href="/terms-and-conditions" className="underline hover:text-orange-600">
                Terms
              </Link>
              ,{' '}
              <Link href="/privacy-policy" className="underline hover:text-orange-600">
                Privacy Policy
              </Link>
              ,{' '}
              <Link href="/shipping-policy" className="underline hover:text-orange-600">
                Shipping Policy
              </Link>
              , and{' '}
              <Link href="/cancellations-and-refunds" className="underline hover:text-orange-600">
                Cancellations &amp; Refunds
              </Link>
              .
            </p>
          </div>
        </div>
      </form>
    </div>
  );
}
