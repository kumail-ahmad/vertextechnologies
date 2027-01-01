'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Heart, Menu, Moon, Search, ShoppingBag, Sun, X } from 'lucide-react';
import { useTheme } from './providers/ThemeProvider';
import { useCurrency } from './providers/CurrencyProvider';
import { useCart } from './providers/CartProvider';
import { useToast } from './providers/ToastProvider';
import { useWishlist } from './providers/WishlistProvider';
import { STORE_INFO } from '@/lib/constants';
import { Logo } from './Logo';

export function Header() {
  const router = useRouter();
  const { theme, toggleTheme } = useTheme();
  const { currency, toggleCurrency } = useCurrency();
  const { itemCount, openCart } = useCart();
  const { savedIds } = useWishlist();
  const { showToast } = useToast();
  const [searchQuery, setSearchQuery] = useState('');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const q = searchQuery.trim();
    router.push(q ? `/shop?q=${encodeURIComponent(q)}` : '/shop');
    setMobileMenuOpen(false);
  };

  const handleCurrencySwitch = () => {
    const next = currency === 'INR' ? 'USD' : 'INR';
    toggleCurrency();
    showToast(`Prices switched to ${next === 'INR' ? 'INR (₹)' : 'USD ($)'}`);
  };

  return (
    <header className="sticky top-0 z-40 border-b border-zinc-200 bg-white/95 backdrop-blur-md print:hidden dark:border-zinc-800 dark:bg-[#09090b]/95">
      {/* Top announcement bar */}
      <div className="bg-zinc-900 px-4 py-1.5 text-center text-xs font-medium text-zinc-100 dark:border-b dark:border-zinc-800 dark:bg-zinc-950">
        {STORE_INFO.shortAddress} •{' '}
        <span className="font-bold text-orange-400">
          Free shipping on orders of ₹1,999 or more.
        </span>
      </div>

      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
        {/* Left: Mobile menu + Custom SVG Logo */}
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => setMobileMenuOpen((v) => !v)}
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-zinc-200 text-zinc-700 hover:bg-zinc-100 md:hidden dark:border-zinc-800 dark:text-zinc-200 dark:hover:bg-zinc-800"
            aria-label="Toggle menu"
          >
            {mobileMenuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>

          <Link href="/" aria-label="Vertex Technologies Home">
            <Logo />
          </Link>
        </div>

        {/* Center: Desktop Search */}
        <form onSubmit={handleSearch} className="hidden max-w-md flex-1 md:flex">
          <div className="relative w-full">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              aria-label="Search catalogue"
              placeholder="Search Arduino, ESP32, Kingston SSD, Logitech..."
              className="w-full rounded-xl border border-zinc-200 bg-stone-50 py-2 pl-10 pr-4 text-sm text-zinc-900 placeholder:text-zinc-400 transition-colors focus:border-orange-600 focus:bg-white focus:outline-none dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-100 dark:focus:border-orange-500"
            />
          </div>
        </form>

        {/* Right: Nav + Controls */}
        <div className="flex items-center gap-1.5 sm:gap-2">
          <nav className="hidden items-center gap-5 pr-2 text-sm font-semibold text-zinc-600 lg:flex dark:text-zinc-300">
            <Link href="/shop" className="transition-colors hover:text-orange-600 dark:hover:text-orange-400">
              Shop
            </Link>
            <Link href="/about" className="transition-colors hover:text-orange-600 dark:hover:text-orange-400">
              About
            </Link>
            <Link href="/contact" className="transition-colors hover:text-orange-600 dark:hover:text-orange-400">
              Contact
            </Link>
          </nav>

          {/* Currency Toggle */}
          <button
            type="button"
            onClick={handleCurrencySwitch}
            className="inline-flex h-9 items-center rounded-lg border border-zinc-200 px-2.5 text-xs font-bold text-zinc-700 transition-colors hover:border-orange-600 hover:text-orange-600 dark:border-zinc-800 dark:text-zinc-200 dark:hover:border-orange-500"
            title="Switch display currency (INR / USD)"
          >
            {currency === 'INR' ? '₹ INR' : '$ USD'}
          </button>

          {/* Saved Wishlist Link */}
          <Link
            href="/wishlist"
            className="relative inline-flex h-9 w-9 items-center justify-center rounded-lg border border-zinc-200 text-zinc-700 transition-colors hover:border-orange-600 hover:text-orange-600 dark:border-zinc-800 dark:text-zinc-200"
            title="Saved wishlist"
            aria-label="Saved wishlist"
          >
            <Heart className="h-4 w-4" />
            {savedIds.length > 0 && (
              <span className="absolute -right-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-orange-600 px-1 text-[10px] font-bold text-white">
                {savedIds.length}
              </span>
            )}
          </Link>

          {/* Dark Mode Toggle */}
          <button
            type="button"
            onClick={toggleTheme}
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-zinc-200 text-zinc-700 transition-colors hover:bg-zinc-100 dark:border-zinc-800 dark:text-zinc-200 dark:hover:bg-zinc-800"
            aria-label="Toggle dark mode"
          >
            {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>

          {/* Cart Button */}
          <button
            type="button"
            onClick={openCart}
            className="relative inline-flex h-9 items-center gap-2 rounded-lg bg-orange-600 px-3.5 text-xs font-bold text-white transition-all hover:bg-orange-700 active:scale-[0.97]"
            aria-label="Open cart"
          >
            <ShoppingBag className="h-4 w-4" />
            <span className="hidden sm:inline">Cart</span>
            {itemCount > 0 && (
              <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-zinc-900 px-1.5 text-[11px] font-bold text-white">
                {itemCount}
              </span>
            )}
          </button>
        </div>
      </div>

      {/* Mobile Search + Menu */}
      {mobileMenuOpen && (
        <div className="border-t border-zinc-200 bg-white px-4 py-4 md:hidden dark:border-zinc-800 dark:bg-[#09090b]">
          <form onSubmit={handleSearch} className="mb-3">
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                aria-label="Search products"
                placeholder="Search products..."
                className="w-full rounded-xl border border-zinc-200 bg-stone-50 py-2 pl-9 pr-4 text-sm text-zinc-900 focus:border-orange-600 focus:outline-none dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-100"
              />
            </div>
          </form>
          <div className="flex flex-col gap-2 text-sm font-medium text-zinc-700 dark:text-zinc-200">
            <Link href="/shop" onClick={() => setMobileMenuOpen(false)} className="rounded-lg px-2 py-1.5 hover:bg-zinc-100 dark:hover:bg-zinc-800">
              All Products
            </Link>
            <Link href="/wishlist" onClick={() => setMobileMenuOpen(false)} className="rounded-lg px-2 py-1.5 hover:bg-zinc-100 dark:hover:bg-zinc-800">
              Wishlist ({savedIds.length})
            </Link>
            <Link href="/about" onClick={() => setMobileMenuOpen(false)} className="rounded-lg px-2 py-1.5 hover:bg-zinc-100 dark:hover:bg-zinc-800">
              About Us
            </Link>
            <Link href="/contact" onClick={() => setMobileMenuOpen(false)} className="rounded-lg px-2 py-1.5 hover:bg-zinc-100 dark:hover:bg-zinc-800">
              Contact
            </Link>
            <Link href="/cart" onClick={() => setMobileMenuOpen(false)} className="rounded-lg px-2 py-1.5 hover:bg-zinc-100 dark:hover:bg-zinc-800">
              View Cart ({itemCount})
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
