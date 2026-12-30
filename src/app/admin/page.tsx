import React from 'react';
import { redirect } from 'next/navigation';
import { getAuthenticatedAdmin } from '@/lib/admin-auth';
import { createAdminSupabase, isSupabaseConfigured } from '@/lib/supabase/server';
import { AdminDashboardClient } from '@/components/AdminDashboardClient';

export default async function AdminPage() {
  if (!isSupabaseConfigured()) {
    redirect('/admin/login');
  }

  const admin = await getAuthenticatedAdmin();
  if (!admin) {
    redirect('/admin/login');
  }

  const supabase = createAdminSupabase();
  const [
    { data: products },
    { data: categories },
    { data: orders },
    { data: invoices },
  ] = await Promise.all([
    supabase.from('products').select('*').order('created_at', { ascending: false }),
    supabase.from('categories').select('*').order('sort_order', { ascending: true }),
    supabase.from('orders').select('*').order('created_at', { ascending: false }),
    supabase.from('invoices').select('*').order('issued_at', { ascending: false }),
  ]);

  return (
    <AdminDashboardClient
      adminEmail={admin.email}
      initialProducts={products || []}
      initialCategories={categories || []}
      initialOrders={orders || []}
      initialInvoices={invoices || []}
    />
  );
}
