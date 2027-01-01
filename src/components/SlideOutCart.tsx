'use client';

import React from 'react';
import Link from 'next/link';
import { Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react';
import { useCart } from './providers/CartProvider';
import { useCurrency } from './providers/CurrencyProvider';
import { formatPrice } from '@/lib/currency';
import { STORE_INFO } from '@/lib/constants';
import { ProductImage } from './ProductImage';

export function SlideOutCart() {
  const {
    items,
    isOpen,
    closeCart,
    updateQuantity,
    removeItem,
    subtotalInr,
    shippingInr,
    totalInr,
  } = useCart();
  const { currency } = useCurrency();

  if (!isOpen) return null;

  const remainingForFreeShipping = Math.max(
    0,
    STORE_INFO.freeShippingThresholdInr - subtotalInr
  );
  const progressPct = Math.min(
    100,
    Math.round((subtotalInr / STORE_INFO.freeShippingThresholdInr) * 100)
  );

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div
        className="fixed inset-0 bg-zinc-950/50 backdrop-blur-xs transition-opacity"
        onClick={closeCart}
      />

      <aside className="relative z-10 flex h-full w-full max-w-md flex-col bg-white shadow-2xl dark:border-l dark:border-zinc-800 dark:bg-[#09090b]">
        <div className="flex items-center justify-between border-b border-zinc-200 px-5 py-4 dark:border-zinc-800">
          <div className="flex items-center gap-2">
            <ShoppingBag className="h-5 w-5 text-orange-600" />
            <h2 className="text-base font-bold text-zinc-900 dark:text-white">
              Your Cart
            </h2>
          </div>
          <button
            type="button"
            onClick={closeCart}
            className="rounded-lg p-1.5 text-zinc-500 hover:bg-zinc-100 dark:text-zinc-400 dark:hover:bg-zinc-800"
            aria-label="Close cart"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Free shipping progress bar */}
        {items.length > 0 && (
          <div className="border-b border-zinc-100 bg-stone-50 px-5 py-3 text-xs text-zinc-600 dark:border-zinc-800 dark:bg-zinc-900/60 dark:text-zinc-300">
            {remainingForFreeShipping > 0 ? (
              <span>
                Add{' '}
                <strong className="text-orange-600 dark:text-orange-400">
                  {formatPrice(remainingForFreeShipping, currency)}
                </strong>{' '}
                more — Free shipping on orders of ₹1,999 or more.
              </span>
            ) : (
              <span className="font-semibold text-emerald-600 dark:text-emerald-400">
                Free shipping on orders of ₹1,999 or more unlocked!
              </span>
            )}
            <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-zinc-200 dark:bg-zinc-800">
              <div
                className="h-full rounded-full bg-orange-600 transition-all duration-300"
                style={{ width: `${progressPct}%` }}
              />
            </div>
          </div>
        )}

        {/* Items */}
        <div className="flex-1 overflow-y-auto px-5 py-4">
          {items.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center text-center">
              <ShoppingBag className="h-12 w-12 text-zinc-300 dark:text-zinc-700" />
              <p className="mt-3 text-sm font-semibold text-zinc-900 dark:text-white">
                Your cart is empty
              </p>
              <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
                Explore microcontrollers, sensors, tools, and computer parts.
              </p>
              <Link
                href="/shop"
                onClick={closeCart}
                className="mt-5 rounded-xl bg-orange-600 px-5 py-2.5 text-xs font-semibold text-white hover:bg-orange-700"
              >
                Browse Shop
              </Link>
            </div>
          ) : (
            <ul className="divide-y divide-zinc-100 dark:divide-zinc-800">
              {items.map(({ product, quantity }) => (
                <li key={product.id} className="flex gap-3.5 py-4">
                  <div className="h-20 w-20 shrink-0 overflow-hidden rounded-xl border border-zinc-200 bg-stone-50 dark:border-zinc-800 dark:bg-zinc-900">
                    <ProductImage product={product} />
                  </div>
                  <div className="flex flex-1 flex-col">
                    <div className="flex items-start justify-between gap-2">
                      <Link
                        href={`/products/${product.slug}`}
                        onClick={closeCart}
                        className="line-clamp-2 text-xs font-semibold text-zinc-900 hover:text-orange-600 dark:text-white"
                      >
                        {product.name}
                      </Link>
                      <button
                        type="button"
                        onClick={() => removeItem(product.id)}
                        className="text-zinc-400 hover:text-red-500"
                        aria-label="Remove item"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                    <span className="mt-1 text-xs font-bold text-zinc-900 dark:text-zinc-100">
                      {formatPrice(product.price_inr * quantity, currency)}
                    </span>
                    <div className="mt-2 flex items-center gap-2">
                      <div className="inline-flex items-center rounded-lg border border-zinc-200 dark:border-zinc-700">
                        <button
                          type="button"
                          onClick={() => updateQuantity(product.id, quantity - 1)}
                          className="p-1.5 text-zinc-600 hover:bg-zinc-100 dark:text-zinc-300 dark:hover:bg-zinc-800"
                          aria-label="Decrease quantity"
                        >
                          <Minus className="h-3 w-3" />
                        </button>
                        <span className="min-w-7 text-center text-xs font-semibold">
                          {quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => updateQuantity(product.id, quantity + 1)}
                          disabled={quantity >= product.stock}
                          className="p-1.5 text-zinc-600 hover:bg-zinc-100 disabled:opacity-40 dark:text-zinc-300 dark:hover:bg-zinc-800"
                          aria-label="Increase quantity"
                        >
                          <Plus className="h-3 w-3" />
                        </button>
                      </div>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Footer */}
        {items.length > 0 && (
          <div className="border-t border-zinc-200 p-5 dark:border-zinc-800">
            <div className="space-y-1.5 text-xs">
              <div className="flex justify-between text-zinc-600 dark:text-zinc-400">
                <span>Subtotal</span>
                <span>{formatPrice(subtotalInr, currency)}</span>
              </div>
              <div className="flex justify-between text-zinc-600 dark:text-zinc-400">
                <span>Shipping</span>
                <span>
                  {shippingInr === 0 ? 'Free' : formatPrice(shippingInr, currency)}
                </span>
              </div>
              <div className="flex justify-between pt-2 text-sm font-bold text-zinc-900 dark:text-white">
                <span>Estimated Total</span>
                <span>{formatPrice(totalInr, currency)}</span>
              </div>
            </div>

            <div className="mt-4 grid grid-cols-2 gap-2.5">
              <Link
                href="/cart"
                onClick={closeCart}
                className="flex items-center justify-center rounded-xl border border-zinc-200 px-4 py-2.5 text-xs font-semibold text-zinc-700 hover:bg-zinc-50 dark:border-zinc-700 dark:text-zinc-200 dark:hover:bg-zinc-800"
              >
                View Cart
              </Link>
              <Link
                href="/checkout"
                onClick={closeCart}
                className="flex items-center justify-center rounded-xl bg-orange-600 px-4 py-2.5 text-xs font-semibold text-white hover:bg-orange-700"
              >
                Checkout
              </Link>
            </div>
          </div>
        )}
      </aside>
    </div>
  );
}
