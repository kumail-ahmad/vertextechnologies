-- Fix PostgreSQL table/schema privileges for Supabase roles (anon, authenticated, service_role)
-- RLS policies still enforce row-level security on all tables.

GRANT USAGE ON SCHEMA public TO anon, authenticated, service_role;

GRANT ALL ON ALL TABLES IN SCHEMA public TO service_role;
GRANT ALL ON ALL SEQUENCES IN SCHEMA public TO service_role;
GRANT ALL ON ALL FUNCTIONS IN SCHEMA public TO service_role;

GRANT SELECT ON public.categories, public.products TO anon, authenticated;
GRANT SELECT ON public.admin_users TO authenticated;
GRANT ALL ON public.categories, public.products, public.orders, public.order_items, public.invoices TO authenticated;

GRANT EXECUTE ON FUNCTION public.is_admin() TO anon, authenticated, service_role;
