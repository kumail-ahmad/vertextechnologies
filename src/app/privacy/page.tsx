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
        Effective Date: December 30, 2026 • {STORE_INFO.name}
      </p>

      <div className="mt-8 space-y-6 text-sm leading-relaxed text-zinc-600 dark:text-zinc-300">
        <section>
          <h2 className="text-base font-bold text-zinc-900 dark:text-white">1. Data We Collect</h2>
          <p className="mt-2">
            When you place an order at {STORE_INFO.name}, we collect your full name, email address, phone number, and shipping address (including city, state, and PIN code) solely to process, pack, ship, and support your order.
          </p>
        </section>
        <section>
          <h2 className="text-base font-bold text-zinc-900 dark:text-white">2. Payment Processing</h2>
          <p className="mt-2">
            All online payments are handled by Razorpay. We never receive, process, or store your card numbers, CVV, UPI PINs, or net-banking passwords on our servers.
          </p>
        </section>
        <section>
          <h2 className="text-base font-bold text-zinc-900 dark:text-white">3. Cookies &amp; Browser Storage</h2>
          <p className="mt-2">
            We use local storage in your browser to persist your shopping cart, saved wishlist items, dark/light theme preference, and currency display choice (INR or USD). Essential authentication cookies are used only for admin dashboard sessions.
          </p>
        </section>
        <section>
          <h2 className="text-base font-bold text-zinc-900 dark:text-white">4. Data Sharing</h2>
          <p className="mt-2">
            We do not sell or rent customer data. Order shipping details are shared only with our courier partners and payment verification services strictly as required to deliver your purchase.
          </p>
        </section>
        <section>
          <h2 className="text-base font-bold text-zinc-900 dark:text-white">5. Contact</h2>
          <p className="mt-2">
            For data access or deletion requests, email {STORE_INFO.email} or call {STORE_INFO.phone}.
          </p>
        </section>
      </div>
    </div>
  );
}
