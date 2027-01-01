'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Eye, Heart, ShoppingBag } from 'lucide-react';
import { Product } from '@/lib/types';
import { formatPrice } from '@/lib/currency';
import { useCurrency } from './providers/CurrencyProvider';
import { useCart } from './providers/CartProvider';
import { useToast } from './providers/ToastProvider';
import { useWishlist } from './providers/WishlistProvider';
import { ProductImage } from './ProductImage';
import { QuickViewModal } from './QuickViewModal';

export function ProductCard({ product }: { product: Product }) {
  const { currency } = useCurrency();
  const { addItem } = useCart();
  const { showToast } = useToast();
  const { isSaved, toggleSaved } = useWishlist();
  const [quickViewOpen, setQuickViewOpen] = useState(false);

  const isOutOfStock = product.stock <= 0;
  const isLowStock = !isOutOfStock && product.stock <= product.low_stock_threshold;
  const hasDiscount =
    product.compare_at_price_inr !== null &&
    product.compare_at_price_inr > product.price_inr;
  const saved = isSaved(product.id);

  return (
    <>
      <div className="group flex flex-col overflow-hidden rounded-2xl border border-zinc-200 bg-white transition-all duration-300 hover:-translate-y-1 hover:border-zinc-300 hover:shadow-lg dark:border-zinc-800 dark:bg-zinc-900/60 dark:hover:border-zinc-700">
        <div className="relative aspect-square w-full overflow-hidden border-b border-zinc-100 bg-stone-50 dark:border-zinc-800 dark:bg-zinc-900">
          <Link href={`/products/${product.slug}`} className="block h-full w-full">
            <ProductImage product={product} />
          </Link>

          {hasDiscount && (
            <span className="absolute left-3 top-3 rounded-full bg-orange-600 px-2.5 py-0.5 text-[11px] font-bold text-white shadow-xs">
              -{Math.round(
                ((product.compare_at_price_inr! - product.price_inr) /
                  product.compare_at_price_inr!) *
                  100
              )}
              %
            </span>
          )}
          {isOutOfStock && (
            <span className="absolute left-3 bottom-3 rounded-full bg-zinc-900/85 px-2.5 py-0.5 text-[11px] font-medium text-white">
              Out of stock
            </span>
          )}
          {isLowStock && (
            <span className="absolute right-3 bottom-3 rounded-full bg-amber-500 px-2.5 py-0.5 text-[11px] font-semibold text-white">
              Only {product.stock} left
            </span>
          )}

          {/* Interactive Quick Actions */}
          <div className="absolute right-2.5 top-2.5 flex flex-col gap-1.5 opacity-100 transition-opacity sm:opacity-0 sm:group-hover:opacity-100">
            <button
              type="button"
              onClick={() => {
                const added = toggleSaved(product.id);
                showToast(added ? 'Saved to wishlist' : 'Removed from wishlist');
              }}
              className={`flex h-8 w-8 items-center justify-center rounded-full border bg-white/95 shadow-xs backdrop-blur-xs transition-colors dark:bg-zinc-900/95 ${
                saved
                  ? 'border-orange-200 text-orange-600 dark:border-orange-900'
                  : 'border-zinc-200 text-zinc-600 hover:text-orange-600 dark:border-zinc-700 dark:text-zinc-300'
              }`}
              title="Save to wishlist"
              aria-label="Save to wishlist"
            >
              <Heart className={`h-3.5 w-3.5 ${saved ? 'fill-current' : ''}`} />
            </button>

            <button
              type="button"
              onClick={() => setQuickViewOpen(true)}
              className="flex h-8 w-8 items-center justify-center rounded-full border border-zinc-200 bg-white/95 text-zinc-600 shadow-xs backdrop-blur-xs transition-colors hover:text-orange-600 dark:border-zinc-700 dark:bg-zinc-900/95 dark:text-zinc-300"
              title="Quick view"
              aria-label="Quick view"
            >
              <Eye className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        <div className="flex flex-1 flex-col p-4">
          <div className="flex items-center justify-between gap-2">
            <span className="truncate text-[11px] font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
              {product.brand || product.category_name}
            </span>
            <span className="shrink-0 font-mono text-[10px] text-zinc-400 dark:text-zinc-500">
              {product.sku}
            </span>
          </div>

          <Link
            href={`/products/${product.slug}`}
            className="mt-1 line-clamp-2 text-sm font-semibold text-zinc-900 transition-colors hover:text-orange-600 dark:text-zinc-100 dark:hover:text-orange-400"
          >
            {product.name}
          </Link>

          <div className="mt-auto pt-4">
            <div className="flex items-baseline gap-2">
              <span className="text-base font-extrabold text-zinc-900 dark:text-white">
                {formatPrice(product.price_inr, currency)}
              </span>
              {hasDiscount && (
                <span className="text-xs text-zinc-400 line-through">
                  {formatPrice(product.compare_at_price_inr!, currency)}
                </span>
              )}
            </div>

            <button
              type="button"
              disabled={isOutOfStock}
              onClick={() => {
                addItem(product, 1);
                showToast(`Added ${product.name.slice(0, 26)}... to cart`);
              }}
              className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl bg-zinc-900 px-3 py-2.5 text-xs font-semibold text-white transition-all hover:bg-orange-600 active:scale-[0.98] disabled:cursor-not-allowed disabled:bg-zinc-200 disabled:text-zinc-500 dark:bg-orange-600 dark:hover:bg-orange-500 dark:disabled:bg-zinc-800 dark:disabled:text-zinc-500"
            >
              <ShoppingBag className="h-3.5 w-3.5" />
              {isOutOfStock ? 'Out of Stock' : 'Add to Cart'}
            </button>
          </div>
        </div>
      </div>

      {quickViewOpen && (
        <QuickViewModal
          product={product}
          onClose={() => setQuickViewOpen(false)}
        />
      )}
    </>
  );
}
