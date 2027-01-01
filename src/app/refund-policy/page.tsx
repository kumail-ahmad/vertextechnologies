import React from 'react';
import { STORE_INFO } from '@/lib/constants';

export default function RefundPolicyPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6 lg:px-8">
      <span className="text-xs font-bold uppercase tracking-widest text-orange-600">
        Store Policy
      </span>
      <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-zinc-900 dark:text-white">
        Cancellations &amp; Refunds Policy
      </h1>
      <p className="mt-2 text-xs text-zinc-500 dark:text-zinc-400">
        {STORE_INFO.name} • {STORE_INFO.shortAddress}
      </p>

      <div className="mt-8 space-y-6 text-sm leading-relaxed text-zinc-600 dark:text-zinc-300">
        <section>
          <h2 className="text-base font-bold text-zinc-900 dark:text-white">
            1. Order Cancellation Policy
          </h2>
          <p className="mt-2">
            Orders may be cancelled before dispatch by emailing{' '}
            <a href={STORE_INFO.emailHref} className="font-semibold text-orange-600 hover:underline">
              {STORE_INFO.email}
            </a>{' '}
            or calling{' '}
            <a href={STORE_INFO.phoneHref} className="font-semibold text-orange-600 hover:underline">
              {STORE_INFO.phone}
            </a>{' '}
            with your order number. Once an order has been dispatched, it can be handled under the return policy below. Pre-dispatch cancellations receive a full 100% refund with no cancellation fees.
          </p>
        </section>

        <section>
          <h2 className="text-base font-bold text-zinc-900 dark:text-white">
            2. 7-Day Return &amp; Dead-on-Arrival (DOA) Replacement
          </h2>
          <p className="mt-2">
            If you receive a damaged, incorrect, or defective product, or wish to return an unopened item in original packaging, please contact us within 7 days of delivery with your order number and photos/unboxing video where applicable.
          </p>
        </section>

        <section>
          <h2 className="text-base font-bold text-zinc-900 dark:text-white">
            3. Return Eligibility
          </h2>
          <p className="mt-2">
            Non-defective returns must be unused, un-soldered, and in their original anti-static or retail packaging with all included accessories. Components damaged due to incorrect voltage, reverse polarity, or soldering after delivery are not eligible for return.
          </p>
        </section>

        <section>
          <h2 className="text-base font-bold text-zinc-900 dark:text-white">
            4. Refund Processing Timeline
          </h2>
          <p className="mt-2">
            Once a cancellation is confirmed or a returned item is inspected at our {STORE_INFO.shortAddress} store, approved refunds are initiated back to your original payment method within 5–7 business days.
          </p>
        </section>
      </div>
    </div>
  );
}
