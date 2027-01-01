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
          <h2 className="text-base font-bold text-zinc-900 dark:text-white">1. Serviceable Area</h2>
          <p className="mt-2">
            Physical product shipping is currently available <strong>within India only</strong>. Customers may enter a separate US or international billing address at checkout for invoicing purposes, while the shipping destination must be a valid Indian address and 6-digit PIN code.
          </p>
        </section>

        <section>
          <h2 className="text-base font-bold text-zinc-900 dark:text-white">2. Processing &amp; Dispatch</h2>
          <p className="mt-2">
            Orders confirmed before 3:00 PM IST (Monday to Saturday) are packed in protective anti-static/bubble-wrap packaging and dispatched the same business day from our {STORE_INFO.shortAddress} store. Orders placed after 3:00 PM IST or on Sundays are dispatched the next business day.
          </p>
        </section>

        <section>
          <h2 className="text-base font-bold text-zinc-900 dark:text-white">3. Shipping Charges</h2>
          <p className="mt-2">
            <strong>Free shipping on orders of ₹{STORE_INFO.freeShippingThresholdInr.toLocaleString('en-IN')} or more.</strong> Orders below ₹{STORE_INFO.freeShippingThresholdInr.toLocaleString('en-IN')} carry a flat ₹{STORE_INFO.flatShippingInr} shipping charge.
          </p>
        </section>

        <section>
          <h2 className="text-base font-bold text-zinc-900 dark:text-white">4. Estimated Delivery Timelines</h2>
          <p className="mt-2">
            Srinagar local deliveries: 1–2 business days. Rest of Jammu &amp; Kashmir: 2–4 business days. Other Indian states and union territories: 4–7 business days depending on courier serviceability.
          </p>
        </section>
      </div>
    </div>
  );
}
