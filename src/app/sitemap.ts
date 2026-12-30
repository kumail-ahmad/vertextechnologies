import type { MetadataRoute } from 'next';
import { getProducts } from '@/lib/catalog';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = (
    process.env.NEXT_PUBLIC_SITE_URL || 'https://vertextechnologies.vercel.app'
  ).replace(/\/$/, '');

  const staticRoutes = [
    '',
    '/shop',
    '/about',
    '/contact',
    '/shipping-policy',
    '/cancellations-and-refunds',
    '/refund-policy',
    '/privacy-policy',
    '/terms-and-conditions',
  ].map((route) => ({
    url: `${baseUrl}${route}`,
    lastModified: new Date('2026-12-30'),
    changeFrequency: route === '' || route === '/shop' ? ('daily' as const) : ('monthly' as const),
    priority: route === '' ? 1 : route === '/shop' ? 0.9 : 0.6,
  }));

  const products = await getProducts();
  const productRoutes = products.map((product) => ({
    url: `${baseUrl}/products/${product.slug}`,
    lastModified: product.created_at ? new Date(product.created_at) : new Date('2026-12-30'),
    changeFrequency: 'weekly' as const,
    priority: 0.8,
  }));

  return [...staticRoutes, ...productRoutes];
}
