'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { ArrowRight, CheckCircle2, Heart, Minus, Plus, ShoppingBag, X } from 'lucide-react';
import { Product } from '@/lib/types';
import { formatPrice } from '@/lib/currency';
import { useCurrency } from './providers/CurrencyProvider';
import { useCart } from './providers/CartProvider';
import { useToast } from './providers/ToastProvider';
import { useWishlist } from './providers/WishlistProvider';
import { ProductImage } from './ProductImage';

interface QuickViewModalProps {
  product: Product | null;
  onClose: () => void;
}

export function QuickViewModal({ product, onClose }: QuickViewModalProps) {
  const { currency } = useCurrency();
  const { addItem } = useCart();
  const { showToast } = useToast();
  const { isSaved, toggleSaved } = useWishlist();
  const [qty, setQty] = useState(1);

  if (!product) return null;

  const isOutOfStock = product.stock <= 0;
  const saved = isSaved(product.id);

  const handleAdd = () => {
    addItem(product, qty);
    showToast(`Added ${qty} × ${product.name.slice(0, 28)}... to cart`);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div
        className="fixed inset-0 bg-zinc-950/60 backdrop-blur-xs"
        onClick={onClose}
      />
      <div className="relative z-10 grid w-full max-w-2xl overflow-hidden rounded-3xl border border-zinc-200 bg-white shadow-2xl sm:grid-cols-2 dark:border-zinc-800 dark:bg-zinc-950">
        <button
          type="button"
          onClick={onClose}
          className="absolute right-3 top-3 z-20 rounded-full bg-white/90 p-2 text-zinc-700 shadow-xs hover:bg-zinc-100 dark:bg-zinc-900 dark:text-zinc-300"
          aria-label="Close quick view"
        >
          <X className="h-4 w-4" />
        </button>

        <div className="aspect-square bg-stone-50 dark:bg-zinc-900">
          <ProductImage product={product} />
        </div>

        <div className="flex flex-col p-6">
          <span className="text-[11px] font-bold uppercase tracking-wider text-orange-600">
            {product.brand || product.category_name} • {product.sku}
          </span>
          <h3 className="mt-1.5 text-lg font-bold leading-snug text-zinc-900 dark:text-white">
            {product.name}
          </h3>

          <div className="mt-3 flex items-baseline gap-2.5">
            <span className="text-2xl font-extrabold text-zinc-900 dark:text-white">
              {formatPrice(product.price_inr, currency)}
            </span>
            {product.compare_at_price_inr &&
              product.compare_at_price_inr > product.price_inr && (
                <span className="text-xs text-zinc-400 line-through">
                  {formatPrice(product.compare_at_price_inr, currency)}
                </span>
              )}
          </div>

          <div className="mt-2.5">
            {isOutOfStock ? (
              <span className="text-xs font-semibold text-red-600">Out of stock</span>
            ) : (
              <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-600">
                <CheckCircle2 className="h-3.5 w-3.5" />
                In stock ({product.stock} units)
              </span>
            )}
          </div>

          <p className="mt-3 line-clamp-3 text-xs leading-relaxed text-zinc-600 dark:text-zinc-400">
            {product.description}
          </p>

          <div className="mt-auto pt-5">
            <div className="flex items-center gap-2">
              <div className="inline-flex items-center rounded-xl border border-zinc-200 dark:border-zinc-700">
                <button
                  type="button"
                  onClick={() => setQty((q) => Math.max(1, q - 1))}
                  className="p-2.5 text-zinc-600 hover:bg-zinc-100 dark:text-zinc-300 dark:hover:bg-zinc-800"
                >
                  <Minus className="h-3.5 w-3.5" />
                </button>
                <span className="min-w-8 text-center text-xs font-bold">{qty}</span>
                <button
                  type="button"
                  onClick={() => setQty((q) => Math.min(product.stock, q + 1))}
                  disabled={qty >= product.stock}
                  className="p-2.5 text-zinc-600 hover:bg-zinc-100 disabled:opacity-40 dark:text-zinc-300 dark:hover:bg-zinc-800"
                >
                  <Plus className="h-3.5 w-3.5" />
                </button>
              </div>

              <button
                type="button"
                disabled={isOutOfStock}
                onClick={handleAdd}
                className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-orange-600 px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-orange-700 disabled:bg-zinc-200 disabled:text-zinc-500"
              >
                <ShoppingBag className="h-3.5 w-3.5" />
                Add to Cart
              </button>

              <button
                type="button"
                onClick={() => {
                  const added = toggleSaved(product.id);
                  showToast(added ? 'Saved to wishlist' : 'Removed from wishlist');
                }}
                className={`rounded-xl border p-2.5 transition-colors ${
                  saved
                    ? 'border-orange-200 bg-orange-50 text-orange-600 dark:border-orange-900 dark:bg-orange-950/40'
                    : 'border-zinc-200 text-zinc-500 hover:bg-zinc-50 dark:border-zinc-700 dark:hover:bg-zinc-800'
                }`}
                aria-label="Toggle wishlist"
              >
                <Heart className={`h-4 w-4 ${saved ? 'fill-current' : ''}`} />
              </button>
            </div>

            <Link
              href={`/products/${product.slug}`}
              onClick={onClose}
              className="mt-3 inline-flex w-full items-center justify-center gap-1 text-xs font-semibold text-zinc-600 hover:text-orange-600 dark:text-zinc-400"
            >
              View full specifications <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
