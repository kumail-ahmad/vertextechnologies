'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { CheckCircle2, Minus, Plus, ShoppingBag, Truck } from 'lucide-react';
import { Product } from '@/lib/types';
import { formatPrice } from '@/lib/currency';
import { useCurrency } from './providers/CurrencyProvider';
import { useCart } from './providers/CartProvider';
import { ProductImage } from './ProductImage';
import { STORE_INFO } from '@/lib/constants';

export function ProductDetailClient({ product }: { product: Product }) {
  const { currency } = useCurrency();
  const { addItem } = useCart();
  const [quantity, setQuantity] = useState(1);

  const isOutOfStock = product.stock <= 0;
  const hasDiscount =
    product.compare_at_price_inr !== null &&
    product.compare_at_price_inr > product.price_inr;

  return (
    <div className="grid gap-8 lg:grid-cols-12">
      {/* Image */}
      <div className="lg:col-span-6">
        <div className="aspect-square overflow-hidden rounded-3xl border border-slate-200 bg-slate-50 dark:border-slate-800 dark:bg-slate-900">
          <ProductImage product={product} />
        </div>
      </div>

      {/* Info */}
      <div className="flex flex-col lg:col-span-6">
        <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
          <Link href="/shop" className="hover:text-orange-600">
            Shop
          </Link>
          <span>/</span>
          <Link
            href={`/shop?category=${product.category_slug || 'all'}`}
            className="hover:text-orange-600"
          >
            {product.category_name}
          </Link>
          <span>/</span>
          <span className="font-mono">{product.sku}</span>
        </div>

        <h1 className="mt-3 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl dark:text-white">
          {product.name}
        </h1>

        {product.brand && (
          <p className="mt-1.5 text-sm font-medium text-slate-500 dark:text-slate-400">
            Brand / Line: <span className="text-slate-800 dark:text-slate-200">{product.brand}</span>
          </p>
        )}

        <div className="mt-5 flex items-baseline gap-3">
          <span className="text-3xl font-extrabold text-slate-900 dark:text-white">
            {formatPrice(product.price_inr, currency)}
          </span>
          {hasDiscount && (
            <span className="text-base text-slate-400 line-through">
              {formatPrice(product.compare_at_price_inr!, currency)}
            </span>
          )}
        </div>
        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
          Inclusive of all applicable taxes. Switch INR/USD in header.
        </p>

        {/* Stock badge */}
        <div className="mt-4">
          {isOutOfStock ? (
            <span className="inline-flex items-center rounded-full bg-red-50 px-3 py-1 text-xs font-semibold text-red-700 dark:bg-red-950/60 dark:text-red-300">
              Out of Stock
            </span>
          ) : (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300">
              <CheckCircle2 className="h-3.5 w-3.5" />
              In Stock ({product.stock} available)
            </span>
          )}
        </div>

        <p className="mt-5 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
          {product.description}
        </p>

        {/* Quantity & Add to Cart */}
        <div className="mt-7 flex flex-wrap items-center gap-3">
          <div className="inline-flex items-center rounded-xl border border-slate-200 dark:border-slate-700">
            <button
              type="button"
              onClick={() => setQuantity((q) => Math.max(1, q - 1))}
              className="p-3 text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
              aria-label="Decrease quantity"
            >
              <Minus className="h-4 w-4" />
            </button>
            <span className="min-w-10 text-center text-sm font-bold">
              {quantity}
            </span>
            <button
              type="button"
              onClick={() => setQuantity((q) => Math.min(product.stock, q + 1))}
              disabled={quantity >= product.stock}
              className="p-3 text-slate-600 hover:bg-slate-100 disabled:opacity-40 dark:text-slate-300 dark:hover:bg-slate-800"
              aria-label="Increase quantity"
            >
              <Plus className="h-4 w-4" />
            </button>
          </div>

          <button
            type="button"
            disabled={isOutOfStock}
            onClick={() => addItem(product, quantity)}
            className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-orange-600 px-6 py-3.5 text-sm font-semibold text-white transition-colors hover:bg-orange-700 disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-500 dark:disabled:bg-slate-800"
          >
            <ShoppingBag className="h-4 w-4" />
            {isOutOfStock ? 'Out of Stock' : 'Add to Cart'}
          </button>
        </div>

        {/* Specs */}
        {product.specs && Object.keys(product.specs).length > 0 && (
          <div className="mt-8 rounded-2xl border border-slate-200 p-4 dark:border-slate-800">
            <h2 className="text-xs font-bold uppercase tracking-wider text-slate-900 dark:text-white">
              Specifications
            </h2>
            <dl className="mt-3 divide-y divide-slate-100 text-xs dark:divide-slate-800">
              {Object.entries(product.specs).map(([key, val]) => (
                <div key={key} className="flex justify-between py-2">
                  <dt className="font-medium text-slate-500 dark:text-slate-400">{key}</dt>
                  <dd className="font-semibold text-slate-900 dark:text-slate-100">{val}</dd>
                </div>
              ))}
            </dl>
          </div>
        )}

        {/* Pickup / Shipping note */}
        <div className="mt-6 flex items-start gap-3 rounded-2xl bg-slate-50 p-4 text-xs text-slate-600 dark:bg-slate-900/70 dark:text-slate-300">
          <Truck className="mt-0.5 h-4 w-4 shrink-0 text-blue-600" />
          <div>
            <p className="font-semibold text-slate-900 dark:text-white">
              Ships from {STORE_INFO.shortAddress}
            </p>
            <p className="mt-0.5">
              Free shipping on orders over {formatPrice(STORE_INFO.freeShippingThresholdInr, currency)}.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
