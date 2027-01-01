'use client';

import React from 'react';
import Link from 'next/link';
import { MapPin, Phone, Mail, MessageCircle } from 'lucide-react';
import { STORE_INFO } from '@/lib/constants';
import { Logo } from './Logo';

export function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="border-t border-zinc-200 bg-stone-50 print:hidden dark:border-zinc-800 dark:bg-[#09090b]">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          {/* Brand */}
          <div>
            <Logo />
            <p className="mt-3 text-xs leading-relaxed text-zinc-600 dark:text-zinc-400">
              Electronics components, development boards, tools, 3D printers, and computer hardware in Srinagar. Products only.
            </p>
            <div className="mt-4 space-y-2 text-xs text-zinc-600 dark:text-zinc-400">
              <a
                href={STORE_INFO.mapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-start gap-2 hover:text-orange-600"
              >
                <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-orange-600" />
                <span>{STORE_INFO.address}</span>
              </a>
              <a
                href={STORE_INFO.phoneHref}
                className="flex items-center gap-2 hover:text-orange-600"
              >
                <Phone className="h-3.5 w-3.5 shrink-0 text-orange-600" />
                <span>{STORE_INFO.phone}</span>
              </a>
              <a
                href={STORE_INFO.whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2 hover:text-orange-600"
              >
                <MessageCircle className="h-3.5 w-3.5 shrink-0 text-orange-600" />
                <span>WhatsApp Support</span>
              </a>
              <a
                href={STORE_INFO.emailHref}
                className="flex items-center gap-2 hover:text-orange-600"
              >
                <Mail className="h-3.5 w-3.5 shrink-0 text-orange-600" />
                <span>{STORE_INFO.email}</span>
              </a>
            </div>
          </div>

          {/* Categories */}
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-zinc-900 dark:text-white">
              Shop Categories
            </h3>
            <ul className="mt-3 space-y-2 text-xs text-zinc-600 dark:text-zinc-400">
              <li><Link href="/shop?category=project-boards" className="hover:text-orange-600">Project Boards</Link></li>
              <li><Link href="/shop?category=sensors-and-modules" className="hover:text-orange-600">Sensors &amp; Modules</Link></li>
              <li><Link href="/shop?category=components" className="hover:text-orange-600">Components</Link></li>
              <li><Link href="/shop?category=tools" className="hover:text-orange-600">Tools</Link></li>
              <li><Link href="/shop?category=computer" className="hover:text-orange-600">Computer Parts</Link></li>
              <li><Link href="/shop?category=accessories" className="hover:text-orange-600">Accessories</Link></li>
              <li><Link href="/shop?category=3d-printers-and-filaments" className="hover:text-orange-600">3D Printers &amp; Filaments</Link></li>
            </ul>
          </div>

          {/* Store */}
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-zinc-900 dark:text-white">
              Store
            </h3>
            <ul className="mt-3 space-y-2 text-xs text-zinc-600 dark:text-zinc-400">
              <li><Link href="/shop" className="hover:text-orange-600">All Products</Link></li>
              <li><Link href="/wishlist" className="hover:text-orange-600">Saved Wishlist</Link></li>
              <li><Link href="/cart" className="hover:text-orange-600">Shopping Cart</Link></li>
              <li><Link href="/about" className="hover:text-orange-600">About Us</Link></li>
              <li><Link href="/contact" className="hover:text-orange-600">Contact &amp; Location</Link></li>
            </ul>
          </div>

          {/* Policies */}
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-zinc-900 dark:text-white">
              Policies
            </h3>
            <ul className="mt-3 space-y-2 text-xs text-zinc-600 dark:text-zinc-400">
              <li><Link href="/shipping-policy" className="hover:text-orange-600">Shipping Policy</Link></li>
              <li><Link href="/cancellations-and-refunds" className="hover:text-orange-600">Cancellations &amp; Refunds</Link></li>
              <li><Link href="/privacy-policy" className="hover:text-orange-600">Privacy Policy</Link></li>
              <li><Link href="/terms-and-conditions" className="hover:text-orange-600">Terms &amp; Conditions</Link></li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-3 border-t border-zinc-200 pt-6 text-xs text-zinc-500 sm:flex-row dark:border-zinc-800 dark:text-zinc-400">
          <p>© {year} {STORE_INFO.name}. All rights reserved.</p>
          <p>Prices displayed in INR (₹) with USD ($) reference. Payments settle in INR.</p>
        </div>
      </div>
    </footer>
  );
}
