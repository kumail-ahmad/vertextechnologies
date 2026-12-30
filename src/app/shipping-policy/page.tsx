import React from 'react';
import { STORE_INFO } from '@/lib/constants';

export default function ShippingPolicyPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6 lg:px-8">
      <span className="text-xs font-bold uppercase tracking-widest text-orange-600">
        Store Policy
      </span>
      <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-zinc-900 dark:text-white">
        Shipping Policy
      </h1>
      <p className="mt-2 text-xs text-zinc-500 dark:text-zinc-400">
        Dispatched from {STORE_INFO.address}
      </p>

      <div className="mt-8 space-y-6 text-sm leading-relaxed text-zinc-600 dark:text-zinc-300">
        <section>
          <h2 className="text-base font-bold text-zinc-900 dark:text-white">1. Processing &amp; Dispatch</h2>
          <p className="mt-2">
            Orders confirmed before 3:00 PM IST (Monday to Saturday) are packed in anti-static/bubble-wrap packaging and dispatched the same business day from our Main Market, Sonwar, Srinagar store.
          </p>
        </section>
        <section>
          <h2 className="text-base font-bold text-zinc-900 dark:text-white">2. Shipping Rates</h2>
          <p className="mt-2">
            Free shipping is automatically applied on all orders of ₹{STORE_INFO.freeShippingThresholdInr} or more. Orders below ₹{STORE_INFO.freeShippingThresholdInr} carry a flat ₹{STORE_INFO.flatShippingInr} shipping charge.
          </p>
        </section>
        <section>
          <h2 className="text-base font-bold text-zinc-900 dark:text-white">3. Estimated Delivery</h2>
          <p className="mt-2">
            Srinagar local deliveries: 1–2 business days. Rest of Jammu &amp; Kashmir: 2–4 business days. Pan-India deliveries: 4–7 business days depending on PIN code serviceability.
          </p>
        </section>
      </div>
    </div>
  );
}
