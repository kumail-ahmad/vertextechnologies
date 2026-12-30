import React from 'react';
import { Product } from '@/lib/types';

const CATEGORY_STUDIO_IMAGES: Record<string, string> = {
  'project-boards': '/images/products/project-boards.jpg',
  'sensors-and-modules': '/images/products/sensors-modules.jpg',
  components: '/images/products/components.jpg',
  tools: '/images/products/tools.jpg',
  computer: '/images/products/computer.jpg',
  accessories: '/images/products/accessories.jpg',
  '3d-printers-and-filaments': '/images/products/3d-printers.jpg',
};

interface ProductImageProps {
  product: Pick<Product, 'name' | 'sku' | 'brand' | 'category_slug' | 'category_name' | 'image_url'>;
  className?: string;
}

export function ProductImage({ product, className = '' }: ProductImageProps) {
  const src =
    product.image_url ||
    CATEGORY_STUDIO_IMAGES[product.category_slug || ''] ||
    '/images/products/project-boards.jpg';

  return (
    <div className="relative h-full w-full overflow-hidden bg-white dark:bg-zinc-900">
      <img
        src={src}
        alt={product.name}
        className={`h-full w-full object-cover transition-transform duration-500 group-hover:scale-105 ${className}`}
        loading="lazy"
      />
      {!product.image_url && (
        <span className="pointer-events-none absolute bottom-2 left-2 rounded-md bg-zinc-900/75 px-2 py-0.5 font-mono text-[10px] font-medium text-white backdrop-blur-xs">
          {product.sku}
        </span>
      )}
    </div>
  );
}
