import React from 'react';
import { STORE_INFO } from '@/lib/constants';

export default function PrivacyPolicyPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6 lg:px-8">
      <span className="text-xs font-bold uppercase tracking-widest text-orange-600">
        Legal
      </span>
      <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-zinc-900 dark:text-white">
        Privacy Policy
      </h1>
      <p className="mt-2 text-xs text-zinc-500 dark:text-zinc-400">
        Effective Date: January 1, 2027 • {STORE_INFO.name}
      </p>

      <div className="mt-8 space-y-6 text-sm leading-relaxed text-zinc-600 dark:text-zinc-300">
        <section>
          <h2 className="text-base font-bold text-zinc-900 dark:text-white">1. Information We Collect</h2>
          <p className="mt-2">
            When you place an order at {STORE_INFO.name} ({STORE_INFO.address}), we collect the following information solely to process, ship, and invoice your purchase:
          </p>
          <ul className="mt-2 list-disc space-y-1 pl-5">
            <li><strong>Contact Information:</strong> Your full name, email address, and phone number.</li>
            <li><strong>Shipping Address:</strong> Street address, city, state/UT, and PIN code within India for order delivery.</li>
            <li><strong>Separate Billing Address:</strong> If you provide a separate billing address (including US or international billing details), we store the billing name, street address, city, state, postal code, and country on your order and itemized invoice.</li>
            <li><strong>Order &amp; Payment References:</strong> Purchased items, quantities, order totals, and payment gateway order/transaction reference IDs.</li>
          </ul>
        </section>

        <section>
          <h2 className="text-base font-bold text-zinc-900 dark:text-white">2. Payment Processing Security</h2>
          <p className="mt-2">
            Online payments are processed through Razorpay when enabled. {STORE_INFO.name} never collects, views, or stores your credit/debit card numbers, CVV, UPI PINs, or net-banking passwords on our servers. We only retain payment verification reference IDs and payment status for order fulfillment and accounting.
          </p>
        </section>

        <section>
          <h2 className="text-base font-bold text-zinc-900 dark:text-white">3. Cookies &amp; Browser Storage</h2>
          <p className="mt-2">
            We use browser <code>localStorage</code> to save your shopping cart items, saved wishlist products, light/dark theme preference, and currency display preference (INR or USD). Essential HTTP cookies are used solely to maintain authenticated sessions for store administration. We do not use third-party advertising trackers.
          </p>
        </section>

        <section>
          <h2 className="text-base font-bold text-zinc-900 dark:text-white">4. Data Sharing &amp; Retention</h2>
          <p className="mt-2">
            We do not sell, rent, or trade customer personal data. Shipping and contact details are shared only with courier/delivery partners and payment verification services strictly as necessary to deliver your order and comply with applicable Indian tax and accounting laws.
          </p>
        </section>

        <section>
          <h2 className="text-base font-bold text-zinc-900 dark:text-white">5. Contact</h2>
          <p className="mt-2">
            For any privacy questions or data correction/deletion requests, contact us at{' '}
            <a href={STORE_INFO.emailHref} className="font-semibold text-orange-600 hover:underline">
              {STORE_INFO.email}
            </a>{' '}
            or call{' '}
            <a href={STORE_INFO.phoneHref} className="font-semibold text-orange-600 hover:underline">
              {STORE_INFO.phone}
            </a>.
          </p>
        </section>
      </div>
    </div>
  );
}
