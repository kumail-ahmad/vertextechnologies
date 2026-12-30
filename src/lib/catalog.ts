import { createServerSupabase, isSupabaseConfigured } from './supabase/server';
import { SEED_CATEGORIES, SEED_PRODUCTS } from './seed-data';
import { Category, Product } from './types';

export interface ProductQueryOptions {
  categorySlug?: string;
  search?: string;
  sort?: 'featured' | 'price-asc' | 'price-desc' | 'newest';
  inStockOnly?: boolean;
  featuredOnly?: boolean;
}

export async function getCategories(): Promise<Category[]> {
  if (!isSupabaseConfigured()) {
    return SEED_CATEGORIES;
  }

  try {
    const supabase = await createServerSupabase();
    const { data, error } = await supabase
      .from('categories')
      .select('*')
      .eq('is_active', true)
      .order('sort_order', { ascending: true });

    if (error || !data || data.length === 0) {
      return SEED_CATEGORIES;
    }
    return data as Category[];
  } catch {
    return SEED_CATEGORIES;
  }
}

export async function getProducts(options: ProductQueryOptions = {}): Promise<Product[]> {
  const { categorySlug, search, sort = 'featured', inStockOnly, featuredOnly } = options;

  let products: Product[] = [];

  if (isSupabaseConfigured()) {
    try {
      const supabase = await createServerSupabase();
      const { data, error } = await supabase
        .from('products')
        .select('*, categories(slug, name)')
        .eq('is_active', true);

      if (!error && data && data.length > 0) {
        products = data.map((row: Record<string, unknown>) => {
          const cat = row.categories as { slug?: string; name?: string } | null;
          return {
            ...(row as unknown as Product),
            category_slug: cat?.slug,
            category_name: cat?.name,
          };
        });
      }
    } catch {
      // Fallback to seed data
    }
  }

  if (products.length === 0) {
    products = [...SEED_PRODUCTS];
  }

  if (categorySlug && categorySlug !== 'all') {
    products = products.filter((p) => p.category_slug === categorySlug);
  }

  if (featuredOnly) {
    products = products.filter((p) => p.is_featured);
  }

  if (inStockOnly) {
    products = products.filter((p) => p.stock > 0);
  }

  if (search && search.trim()) {
    const q = search.trim().toLowerCase();
    products = products.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q) ||
        (p.brand && p.brand.toLowerCase().includes(q)) ||
        p.sku.toLowerCase().includes(q) ||
        (p.category_name && p.category_name.toLowerCase().includes(q))
    );
  }

  switch (sort) {
    case 'price-asc':
      products.sort((a, b) => a.price_inr - b.price_inr);
      break;
    case 'price-desc':
      products.sort((a, b) => b.price_inr - a.price_inr);
      break;
    case 'newest':
      products.sort((a, b) =>
        (b.created_at || '').localeCompare(a.created_at || '')
      );
      break;
    case 'featured':
    default:
      products.sort((a, b) => Number(b.is_featured) - Number(a.is_featured));
      break;
  }

  return products;
}

export async function getProductBySlug(slug: string): Promise<Product | null> {
  if (isSupabaseConfigured()) {
    try {
      const supabase = await createServerSupabase();
      const { data, error } = await supabase
        .from('products')
        .select('*, categories(slug, name)')
        .eq('slug', slug)
        .eq('is_active', true)
        .single();

      if (!error && data) {
        const cat = (data as Record<string, unknown>).categories as {
          slug?: string;
          name?: string;
        } | null;
        return {
          ...(data as unknown as Product),
          category_slug: cat?.slug,
          category_name: cat?.name,
        };
      }
    } catch {
      // Fallback
    }
  }

  return SEED_PRODUCTS.find((p) => p.slug === slug && p.is_active) || null;
}
