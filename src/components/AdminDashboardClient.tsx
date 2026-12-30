'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  AlertTriangle,
  Database,
  Download,
  Edit3,
  Eye,
  EyeOff,
  FileText,
  IndianRupee,
  LogOut,
  Minus,
  Package,
  Plus,
  ShoppingBag,
  Trash2,
  TrendingUp,
  Upload,
  X,
} from 'lucide-react';
import { Category, Invoice, InvoiceItem, Order, OrderStatus, Product } from '@/lib/types';
import { formatPrice } from '@/lib/currency';
import { createClient } from '@/lib/supabase/client';

interface AdminDashboardClientProps {
  adminEmail: string;
  initialProducts: Product[];
  initialCategories: Category[];
  initialOrders: Order[];
  initialInvoices: Invoice[];
}

function downloadCsv(filename: string, rows: Array<Record<string, unknown>>) {
  if (rows.length === 0) return;
  const headers = Object.keys(rows[0]);
  const csv = [
    headers.join(','),
    ...rows.map((r) =>
      headers
        .map((h) => {
          const v = r[h] ?? '';
          const str = String(v).replace(/"/g, '""');
          return `"${str}"`;
        })
        .join(',')
    ),
  ].join('\n');

  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export function AdminDashboardClient({
  adminEmail,
  initialProducts,
  initialCategories,
  initialOrders,
  initialInvoices,
}: AdminDashboardClientProps) {
  const router = useRouter();
  const [tab, setTab] = useState<'products' | 'categories' | 'orders' | 'invoices' | 'analytics'>('products');
  const [products, setProducts] = useState<Product[]>(initialProducts);
  const [categories, setCategories] = useState<Category[]>(initialCategories);
  const [orders, setOrders] = useState<Order[]>(initialOrders);
  const [invoices, setInvoices] = useState<Invoice[]>(initialInvoices);
  const [search, setSearch] = useState('');
  const [lowStockOnly, setLowStockOnly] = useState(false);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [seeding, setSeeding] = useState(false);

  // Selected Order Detail Modal
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);

  // Product Form Modal State
  const [editingProduct, setEditingProduct] = useState<Partial<Product> | null>(null);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);

  // Category Form State
  const [newCatName, setNewCatName] = useState('');
  const [newCatSlug, setNewCatSlug] = useState('');

  // Create Invoice Modal State
  const [invoiceModalOpen, setInvoiceModalOpen] = useState(false);
  const [invCustomer, setInvCustomer] = useState({
    customer_name: '',
    customer_phone: '',
    customer_email: '',
    billing_address: '',
    customer_gstin: '',
    discount_inr: 0,
    shipping_inr: 0,
    payment_method: 'cash',
    payment_status: 'paid' as 'paid' | 'unpaid',
    notes: '',
  });
  const [invItems, setInvItems] = useState<InvoiceItem[]>([
    { name: '', sku: '', quantity: 1, unit_price_inr: 0, total_price_inr: 0 },
  ]);
  const [savingInvoice, setSavingInvoice] = useState(false);

  // Revenue & Analytics Calculations
  const analytics = useMemo(() => {
    const paidOrders = orders.filter((o) => o.payment_status === 'paid');
    const paidOrderIds = new Set(paidOrders.map((o) => o.id));

    const manualPaidInvoices = invoices.filter(
      (inv) =>
        inv.payment_status === 'paid' &&
        (!inv.order_id || !paidOrderIds.has(inv.order_id))
    );

    const onlineRevenue = paidOrders.reduce((s, o) => s + o.total_inr, 0);
    const manualRevenue = manualPaidInvoices.reduce((s, i) => s + i.total_inr, 0);
    const totalRevenue = onlineRevenue + manualRevenue;

    const now = new Date();
    const thisMonthPrefix = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
    const monthOrdersRev = paidOrders
      .filter((o) => o.created_at.startsWith(thisMonthPrefix))
      .reduce((s, o) => s + o.total_inr, 0);
    const monthManualRev = manualPaidInvoices
      .filter((i) => i.issued_at.startsWith(thisMonthPrefix))
      .reduce((s, i) => s + i.total_inr, 0);

    const totalTransactions = paidOrders.length + manualPaidInvoices.length;
    const avgOrderValue =
      totalTransactions > 0 ? Math.round(totalRevenue / totalTransactions) : 0;

    const totalStockUnits = products.reduce((s, p) => s + p.stock, 0);
    const inventoryValuationInr = products.reduce(
      (s, p) => s + p.price_inr * p.stock,
      0
    );

    const categoryBreakdown = categories.map((cat) => {
      const catProds = products.filter((p) => p.category_id === cat.id);
      const units = catProds.reduce((s, p) => s + p.stock, 0);
      const valueInr = catProds.reduce((s, p) => s + p.price_inr * p.stock, 0);
      return {
        id: cat.id,
        name: cat.name,
        productCount: catProds.length,
        units,
        valueInr,
      };
    });

    return {
      totalRevenue,
      monthRevenue: monthOrdersRev + monthManualRev,
      paidOrdersCount: paidOrders.length,
      pendingOrdersCount: orders.filter((o) => o.payment_status === 'pending').length,
      avgOrderValue,
      totalInvoices: invoices.length,
      totalStockUnits,
      inventoryValuationInr,
      categoryBreakdown,
    };
  }, [orders, invoices, products, categories]);

  const lowStockProducts = products.filter(
    (p) => p.stock <= p.low_stock_threshold
  );

  const filteredProducts = products.filter((p) => {
    if (lowStockOnly && p.stock > p.low_stock_threshold) return false;
    if (!search.trim()) return true;
    const q = search.toLowerCase();
    return (
      p.name.toLowerCase().includes(q) ||
      p.sku.toLowerCase().includes(q) ||
      (p.brand && p.brand.toLowerCase().includes(q))
    );
  });

  const handleLogout = async () => {
    const supabase = createClient();
    await supabase.auth.signOut();
    window.location.assign('/admin/login');
  };

  const handleSeedDatabase = async () => {
    setSeeding(true);
    setStatusMsg(null);
    const res = await fetch('/api/admin/seed', { method: 'POST' });
    const data = await res.json();
    setSeeding(false);
    if (res.ok) {
      setStatusMsg(`Seeded ${data.categories} categories and ${data.products} products.`);
      router.refresh();
    } else {
      setStatusMsg(data.error || 'Seed failed.');
    }
  };

  const handleImageUpload = async (file: File) => {
    setUploading(true);
    const fd = new FormData();
    fd.append('file', file);
    const res = await fetch('/api/admin/upload', { method: 'POST', body: fd });
    const data = await res.json();
    setUploading(false);
    if (res.ok && data.url) {
      setEditingProduct((prev) => (prev ? { ...prev, image_url: data.url } : prev));
    } else {
      setStatusMsg(data.error || 'Upload failed.');
    }
  };

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingProduct) return;
    setSaving(true);

    const isEdit = Boolean(editingProduct.id);
    const url = isEdit
      ? `/api/admin/products/${editingProduct.id}`
      : '/api/admin/products';
    const method = isEdit ? 'PATCH' : 'POST';

    const payload = {
      name: editingProduct.name,
      slug:
        editingProduct.slug ||
        editingProduct.name?.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, ''),
      sku: editingProduct.sku,
      brand: editingProduct.brand || null,
      category_id: editingProduct.category_id || categories[0]?.id,
      description: editingProduct.description || '',
      price_inr: Number(editingProduct.price_inr || 0),
      compare_at_price_inr: editingProduct.compare_at_price_inr
        ? Number(editingProduct.compare_at_price_inr)
        : null,
      stock: Number(editingProduct.stock ?? 0),
      low_stock_threshold: Number(editingProduct.low_stock_threshold ?? 5),
      image_url: editingProduct.image_url || null,
      is_active: editingProduct.is_active ?? true,
      is_featured: editingProduct.is_featured ?? false,
    };

    const res = await fetch(url, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    const data = await res.json();
    setSaving(false);

    if (res.ok && data.product) {
      if (isEdit) {
        setProducts((prev) =>
          prev.map((p) => (p.id === data.product.id ? { ...p, ...data.product } : p))
        );
      } else {
        setProducts((prev) => [data.product, ...prev]);
      }
      setEditingProduct(null);
      setStatusMsg('Product saved.');
    } else {
      setStatusMsg(data.error || 'Failed to save product.');
    }
  };

  const adjustProductStock = async (product: Product, delta: number) => {
    const nextStock = Math.max(0, product.stock + delta);
    const res = await fetch(`/api/admin/products/${product.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ stock: nextStock }),
    });
    if (res.ok) {
      setProducts((prev) =>
        prev.map((p) => (p.id === product.id ? { ...p, stock: nextStock } : p))
      );
    }
  };

  const toggleProductActive = async (product: Product) => {
    const res = await fetch(`/api/admin/products/${product.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ is_active: !product.is_active }),
    });
    if (res.ok) {
      setProducts((prev) =>
        prev.map((p) =>
          p.id === product.id ? { ...p, is_active: !p.is_active } : p
        )
      );
    }
  };

  const deleteProduct = async (id: string) => {
    if (!confirm('Delete this product permanently?')) return;
    const res = await fetch(`/api/admin/products/${id}`, { method: 'DELETE' });
    if (res.ok) {
      setProducts((prev) => prev.filter((p) => p.id !== id));
    }
  };

  const handleAddCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch('/api/admin/categories', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: newCatName,
        slug:
          newCatSlug ||
          newCatName.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, ''),
        sort_order: categories.length + 1,
      }),
    });
    const data = await res.json();
    if (res.ok && data.category) {
      setCategories((prev) => [...prev, data.category]);
      setNewCatName('');
      setNewCatSlug('');
    }
  };

  const updateOrderStatus = async (orderId: string, order_status: OrderStatus) => {
    const res = await fetch(`/api/admin/orders/${orderId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ order_status }),
    });
    if (res.ok) {
      setOrders((prev) =>
        prev.map((o) => (o.id === orderId ? { ...o, order_status } : o))
      );
    }
  };

  const handleCreateInvoice = async (e: React.FormEvent) => {
    e.preventDefault();
    const validItems = invItems.filter((i) => i.name.trim() && i.quantity > 0);
    if (validItems.length === 0) {
      setStatusMsg('Add at least one valid line item.');
      return;
    }

    setSavingInvoice(true);
    const res = await fetch('/api/admin/invoices', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        ...invCustomer,
        items: validItems,
      }),
    });
    const data = await res.json();
    setSavingInvoice(false);

    if (res.ok && data.invoice) {
      setInvoices((prev) => [data.invoice, ...prev]);
      setInvoiceModalOpen(false);
      setInvCustomer({
        customer_name: '',
        customer_phone: '',
        customer_email: '',
        billing_address: '',
        customer_gstin: '',
        discount_inr: 0,
        shipping_inr: 0,
        payment_method: 'cash',
        payment_status: 'paid',
        notes: '',
      });
      setInvItems([{ name: '', sku: '', quantity: 1, unit_price_inr: 0, total_price_inr: 0 }]);
      setStatusMsg(`Invoice ${data.invoice.invoice_number} created.`);
    } else {
      setStatusMsg(data.error || 'Failed to create invoice.');
    }
  };

  const toggleInvoicePaid = async (inv: Invoice) => {
    const nextStatus = inv.payment_status === 'paid' ? 'unpaid' : 'paid';
    const res = await fetch(`/api/admin/invoices/${inv.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ payment_status: nextStatus }),
    });
    if (res.ok) {
      setInvoices((prev) =>
        prev.map((i) => (i.id === inv.id ? { ...i, payment_status: nextStatus } : i))
      );
    }
  };

  const deleteInvoice = async (id: string) => {
    if (!confirm('Delete this invoice?')) return;
    const res = await fetch(`/api/admin/invoices/${id}`, { method: 'DELETE' });
    if (res.ok) {
      setInvoices((prev) => prev.filter((i) => i.id !== id));
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-zinc-200 pb-5 dark:border-zinc-800">
        <div>
          <h1 className="text-2xl font-bold text-zinc-900 dark:text-white">
            Admin Dashboard
          </h1>
          <p className="text-xs text-zinc-500 dark:text-zinc-400">
            Signed in as {adminEmail}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={handleSeedDatabase}
            disabled={seeding}
            className="inline-flex items-center gap-1.5 rounded-xl border border-zinc-200 px-3.5 py-2 text-xs font-semibold text-zinc-700 hover:bg-zinc-50 dark:border-zinc-700 dark:text-zinc-200 dark:hover:bg-zinc-800"
          >
            <Database className="h-3.5 w-3.5 text-orange-600" />
            {seeding ? 'Seeding...' : 'Seed Catalogue'}
          </button>
          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex items-center gap-1.5 rounded-xl bg-zinc-900 px-3.5 py-2 text-xs font-semibold text-white hover:bg-zinc-800 dark:bg-zinc-800"
          >
            <LogOut className="h-3.5 w-3.5" />
            Sign Out
          </button>
        </div>
      </div>

      {/* Revenue & Analytics Cards */}
      <div className="mt-6 grid grid-cols-2 gap-4 lg:grid-cols-5">
        <div className="rounded-2xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900/50">
          <div className="flex items-center justify-between text-xs font-semibold text-zinc-500">
            <span>Total Revenue</span>
            <IndianRupee className="h-4 w-4 text-orange-600" />
          </div>
          <p className="mt-2 text-xl font-extrabold text-zinc-900 sm:text-2xl dark:text-white">
            {formatPrice(analytics.totalRevenue, 'INR')}
          </p>
          <p className="mt-1 text-[11px] text-zinc-500">
            This month: {formatPrice(analytics.monthRevenue, 'INR')}
          </p>
        </div>

        <div className="rounded-2xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900/50">
          <div className="flex items-center justify-between text-xs font-semibold text-zinc-500">
            <span>Paid Orders</span>
            <ShoppingBag className="h-4 w-4 text-orange-600" />
          </div>
          <p className="mt-2 text-xl font-extrabold text-zinc-900 sm:text-2xl dark:text-white">
            {analytics.paidOrdersCount}
          </p>
          <p className="mt-1 text-[11px] text-zinc-500">
            Pending: {analytics.pendingOrdersCount}
          </p>
        </div>

        <div className="rounded-2xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900/50">
          <div className="flex items-center justify-between text-xs font-semibold text-zinc-500">
            <span>Avg Order Value</span>
            <TrendingUp className="h-4 w-4 text-orange-600" />
          </div>
          <p className="mt-2 text-xl font-extrabold text-zinc-900 sm:text-2xl dark:text-white">
            {formatPrice(analytics.avgOrderValue, 'INR')}
          </p>
          <p className="mt-1 text-[11px] text-zinc-500">
            Online + store bills
          </p>
        </div>

        <div className="rounded-2xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900/50">
          <div className="flex items-center justify-between text-xs font-semibold text-zinc-500">
            <span>Stock Value</span>
            <Package className="h-4 w-4 text-orange-600" />
          </div>
          <p className="mt-2 text-xl font-extrabold text-zinc-900 sm:text-2xl dark:text-white">
            {formatPrice(analytics.inventoryValuationInr, 'INR')}
          </p>
          <p className="mt-1 text-[11px] text-zinc-500">
            {analytics.totalStockUnits} total units
          </p>
        </div>

        <div className="col-span-2 rounded-2xl border border-zinc-200 bg-white p-4 lg:col-span-1 dark:border-zinc-800 dark:bg-zinc-900/50">
          <div className="flex items-center justify-between text-xs font-semibold text-zinc-500">
            <span>Invoices Issued</span>
            <FileText className="h-4 w-4 text-orange-600" />
          </div>
          <p className="mt-2 text-xl font-extrabold text-zinc-900 sm:text-2xl dark:text-white">
            {analytics.totalInvoices}
          </p>
          <p className="mt-1 text-[11px] text-zinc-500">
            Auto + manual bills
          </p>
        </div>
      </div>

      {statusMsg && (
        <div className="mt-4 rounded-xl border border-orange-200 bg-orange-50 px-4 py-2.5 text-xs font-medium text-orange-800 dark:border-orange-900/60 dark:bg-orange-950/50 dark:text-orange-200">
          {statusMsg}
        </div>
      )}

      {/* Low Stock Alert Banner */}
      {lowStockProducts.length > 0 && (
        <div className="mt-5 rounded-2xl border border-amber-200 bg-amber-50 p-4 dark:border-amber-900/60 dark:bg-amber-950/30">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-sm font-bold text-amber-800 dark:text-amber-300">
              <AlertTriangle className="h-4 w-4" />
              Low-Stock Alerts ({lowStockProducts.length} items)
            </div>
            <button
              type="button"
              onClick={() => {
                setTab('products');
                setLowStockOnly((v) => !v);
              }}
              className="text-xs font-semibold text-amber-900 underline dark:text-amber-200"
            >
              {lowStockOnly ? 'Show All Products' : 'Filter Low Stock'}
            </button>
          </div>
          <div className="mt-2 flex flex-wrap gap-2">
            {lowStockProducts.slice(0, 8).map((p) => (
              <span
                key={p.id}
                className="rounded-lg bg-white px-2.5 py-1 text-xs font-medium text-amber-900 shadow-2xs dark:bg-zinc-900 dark:text-amber-200"
              >
                {p.name} ({p.stock} left)
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Tabs */}
      <div className="mt-6 flex gap-2 overflow-x-auto border-b border-zinc-200 dark:border-zinc-800">
        {(['products', 'categories', 'orders', 'invoices', 'analytics'] as const).map((t) => (
          <button
            key={t}
            type="button"
            onClick={() => setTab(t)}
            className={`shrink-0 border-b-2 px-4 py-2.5 text-sm font-semibold capitalize transition-colors ${
              tab === t
                ? 'border-orange-600 text-orange-600'
                : 'border-transparent text-zinc-500 hover:text-zinc-800 dark:text-zinc-400'
            }`}
          >
            {t}
            {t !== 'analytics' && (
              <>
                {' ('}
                {t === 'products'
                  ? products.length
                  : t === 'categories'
                    ? categories.length
                    : t === 'orders'
                      ? orders.length
                      : invoices.length}
                {')'}
              </>
            )}
          </button>
        ))}
      </div>

      {/* Products Tab */}
      {tab === 'products' && (
        <div className="mt-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-3">
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                aria-label="Search products"
                className="w-full max-w-xs rounded-xl border border-zinc-200 bg-white px-3.5 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-900"
              />
              <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-medium text-zinc-600 dark:text-zinc-300">
                <input
                  type="checkbox"
                  checked={lowStockOnly}
                  onChange={(e) => setLowStockOnly(e.target.checked)}
                />
                Low stock only
              </label>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() =>
                  downloadCsv(
                    'vertex-products.csv',
                    products.map((p) => ({
                      SKU: p.sku,
                      Name: p.name,
                      Brand: p.brand || '',
                      Price_INR: p.price_inr,
                      Stock: p.stock,
                      Active: p.is_active,
                    }))
                  )
                }
                className="inline-flex items-center gap-1.5 rounded-xl border border-zinc-200 px-3.5 py-2 text-xs font-semibold text-zinc-700 hover:bg-zinc-50 dark:border-zinc-700 dark:text-zinc-200"
              >
                <Download className="h-3.5 w-3.5" />
                Export CSV
              </button>
              <button
                type="button"
                onClick={() =>
                  setEditingProduct({
                    name: '',
                    sku: '',
                    brand: '',
                    category_id: categories[0]?.id || '',
                    description: '',
                    price_inr: 0,
                    stock: 10,
                    low_stock_threshold: 5,
                    is_active: true,
                    is_featured: false,
                  })
                }
                className="inline-flex items-center gap-1.5 rounded-xl bg-orange-600 px-4 py-2.5 text-xs font-semibold text-white hover:bg-orange-700"
              >
                <Plus className="h-4 w-4" />
                Add Product
              </button>
            </div>
          </div>

          <div className="mt-4 overflow-x-auto rounded-2xl border border-zinc-200 dark:border-zinc-800">
            <table className="w-full text-left text-xs">
              <thead className="bg-zinc-50 text-zinc-500 dark:bg-zinc-900 dark:text-zinc-400">
                <tr>
                  <th className="px-4 py-3 font-semibold">Product</th>
                  <th className="px-4 py-3 font-semibold">SKU</th>
                  <th className="px-4 py-3 font-semibold">Price</th>
                  <th className="px-4 py-3 font-semibold">Stock</th>
                  <th className="px-4 py-3 font-semibold">Status</th>
                  <th className="px-4 py-3 text-right font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-200 dark:divide-zinc-800">
                {filteredProducts.map((p) => (
                  <tr key={p.id} className="hover:bg-zinc-50/60 dark:hover:bg-zinc-900/40">
                    <td className="px-4 py-3 font-medium text-zinc-900 dark:text-white">
                      {p.name}
                    </td>
                    <td className="px-4 py-3 font-mono text-zinc-500">{p.sku}</td>
                    <td className="px-4 py-3 font-semibold">{formatPrice(p.price_inr, 'INR')}</td>
                    <td className="px-4 py-3">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => adjustProductStock(p, -1)}
                          className="rounded border border-zinc-200 p-1 hover:bg-zinc-100 dark:border-zinc-700 dark:hover:bg-zinc-800"
                          title="Decrease stock"
                        >
                          <Minus className="h-3 w-3" />
                        </button>
                        <span
                          className={`min-w-8 rounded-full px-2 py-0.5 text-center font-semibold ${
                            p.stock <= p.low_stock_threshold
                              ? 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300'
                              : 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300'
                          }`}
                        >
                          {p.stock}
                        </span>
                        <button
                          type="button"
                          onClick={() => adjustProductStock(p, 1)}
                          className="rounded border border-zinc-200 p-1 hover:bg-zinc-100 dark:border-zinc-700 dark:hover:bg-zinc-800"
                          title="Increase stock"
                        >
                          <Plus className="h-3 w-3" />
                        </button>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      {p.is_active ? 'Visible' : 'Hidden'}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => setEditingProduct(p)}
                          className="rounded-lg p-1.5 text-zinc-500 hover:bg-zinc-100 dark:hover:bg-zinc-800"
                          title="Edit"
                        >
                          <Edit3 className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => toggleProductActive(p)}
                          className="rounded-lg p-1.5 text-zinc-500 hover:bg-zinc-100 dark:hover:bg-zinc-800"
                          title={p.is_active ? 'Hide product' : 'Show product'}
                        >
                          {p.is_active ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                        </button>
                        <button
                          type="button"
                          onClick={() => deleteProduct(p.id)}
                          className="rounded-lg p-1.5 text-red-500 hover:bg-red-50 dark:hover:bg-red-950/40"
                          title="Delete"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Categories Tab */}
      {tab === 'categories' && (
        <div className="mt-6 space-y-6">
          <form onSubmit={handleAddCategory} className="flex flex-wrap gap-3">
            <input
              required
              type="text"
              value={newCatName}
              onChange={(e) => setNewCatName(e.target.value)}
              aria-label="Category name"
              className="rounded-xl border border-zinc-200 px-3.5 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-900"
            />
            <input
              type="text"
              value={newCatSlug}
              onChange={(e) => setNewCatSlug(e.target.value)}
              aria-label="Category slug"
              className="rounded-xl border border-zinc-200 px-3.5 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-900"
            />
            <button
              type="submit"
              className="rounded-xl bg-orange-600 px-4 py-2 text-xs font-semibold text-white hover:bg-orange-700"
            >
              Add Category
            </button>
          </form>

          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {categories.map((c) => (
              <div
                key={c.id}
                className="rounded-2xl border border-zinc-200 p-4 dark:border-zinc-800"
              >
                <p className="font-bold text-zinc-900 dark:text-white">{c.name}</p>
                <p className="font-mono text-xs text-zinc-500">{c.slug}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Orders Tab */}
      {tab === 'orders' && (
        <div className="mt-6">
          <div className="flex justify-end">
            <button
              type="button"
              onClick={() =>
                downloadCsv(
                  'vertex-orders.csv',
                  orders.map((o) => ({
                    Order_Number: o.order_number,
                    Customer: o.customer_name,
                    Phone: o.customer_phone,
                    Email: o.customer_email,
                    Total_INR: o.total_inr,
                    Payment_Status: o.payment_status,
                    Order_Status: o.order_status,
                    Date: o.created_at,
                  }))
                )
              }
              className="inline-flex items-center gap-1.5 rounded-xl border border-zinc-200 px-3.5 py-2 text-xs font-semibold text-zinc-700 hover:bg-zinc-50 dark:border-zinc-700 dark:text-zinc-200"
            >
              <Download className="h-3.5 w-3.5" />
              Export Orders CSV
            </button>
          </div>

          <div className="mt-4 overflow-x-auto rounded-2xl border border-zinc-200 dark:border-zinc-800">
            <table className="w-full text-left text-xs">
              <thead className="bg-zinc-50 text-zinc-500 dark:bg-zinc-900 dark:text-zinc-400">
                <tr>
                  <th className="px-4 py-3 font-semibold">Order #</th>
                  <th className="px-4 py-3 font-semibold">Customer</th>
                  <th className="px-4 py-3 font-semibold">Total</th>
                  <th className="px-4 py-3 font-semibold">Payment</th>
                  <th className="px-4 py-3 font-semibold">Fulfillment</th>
                  <th className="px-4 py-3 text-right font-semibold">Details</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-200 dark:divide-zinc-800">
                {orders.map((o) => (
                  <tr key={o.id}>
                    <td className="px-4 py-3 font-mono font-bold">{o.order_number}</td>
                    <td className="px-4 py-3">
                      <p className="font-semibold">{o.customer_name}</p>
                      <p className="text-zinc-500">{o.customer_phone}</p>
                    </td>
                    <td className="px-4 py-3 font-semibold">{formatPrice(o.total_inr, 'INR')}</td>
                    <td className="px-4 py-3 capitalize">{o.payment_status}</td>
                    <td className="px-4 py-3">
                      <select
                        value={o.order_status}
                        onChange={(e) =>
                          updateOrderStatus(o.id, e.target.value as OrderStatus)
                        }
                        className="rounded-lg border border-zinc-200 bg-white px-2.5 py-1 text-xs dark:border-zinc-700 dark:bg-zinc-900"
                      >
                        {(['pending', 'confirmed', 'packed', 'shipped', 'delivered', 'cancelled'] as const).map(
                          (s) => (
                            <option key={s} value={s}>
                              {s}
                            </option>
                          )
                        )}
                      </select>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <button
                        type="button"
                        onClick={() => setSelectedOrder(o)}
                        className="rounded-lg border border-zinc-200 px-2.5 py-1 text-[11px] font-semibold hover:border-orange-600 hover:text-orange-600 dark:border-zinc-700"
                      >
                        View
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Invoices Tab */}
      {tab === 'invoices' && (
        <div className="mt-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-xs text-zinc-500 dark:text-zinc-400">
              Includes auto-generated invoices for online Razorpay orders and manual Vertex Technologies store invoices.
            </p>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() =>
                  downloadCsv(
                    'vertex-invoices.csv',
                    invoices.map((i) => ({
                      Invoice_Number: i.invoice_number,
                      Customer: i.customer_name,
                      Phone: i.customer_phone || '',
                      Subtotal_INR: i.subtotal_inr,
                      Tax_INR: i.tax_inr,
                      Total_INR: i.total_inr,
                      Method: i.payment_method,
                      Status: i.payment_status,
                      Issued_At: i.issued_at,
                    }))
                  )
                }
                className="inline-flex items-center gap-1.5 rounded-xl border border-zinc-200 px-3.5 py-2 text-xs font-semibold text-zinc-700 hover:bg-zinc-50 dark:border-zinc-700 dark:text-zinc-200"
              >
                <Download className="h-3.5 w-3.5" />
                Export CSV
              </button>
              <button
                type="button"
                onClick={() => setInvoiceModalOpen(true)}
                className="inline-flex items-center gap-1.5 rounded-xl bg-orange-600 px-4 py-2.5 text-xs font-semibold text-white hover:bg-orange-700"
              >
                <Plus className="h-4 w-4" />
                Create Invoice
              </button>
            </div>
          </div>

          <div className="mt-4 overflow-x-auto rounded-2xl border border-zinc-200 dark:border-zinc-800">
            <table className="w-full text-left text-xs">
              <thead className="bg-zinc-50 text-zinc-500 dark:bg-zinc-900 dark:text-zinc-400">
                <tr>
                  <th className="px-4 py-3 font-semibold">Invoice #</th>
                  <th className="px-4 py-3 font-semibold">Customer</th>
                  <th className="px-4 py-3 font-semibold">Date</th>
                  <th className="px-4 py-3 font-semibold">Method</th>
                  <th className="px-4 py-3 font-semibold">Total</th>
                  <th className="px-4 py-3 font-semibold">Status</th>
                  <th className="px-4 py-3 text-right font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-200 dark:divide-zinc-800">
                {invoices.map((inv) => (
                  <tr key={inv.id}>
                    <td className="px-4 py-3 font-mono font-bold">{inv.invoice_number}</td>
                    <td className="px-4 py-3">
                      <p className="font-semibold">{inv.customer_name}</p>
                      {inv.customer_phone && <p className="text-zinc-500">{inv.customer_phone}</p>}
                    </td>
                    <td className="px-4 py-3 text-zinc-500">
                      {new Date(inv.issued_at).toLocaleDateString('en-IN')}
                    </td>
                    <td className="px-4 py-3 uppercase">{inv.payment_method}</td>
                    <td className="px-4 py-3 font-bold">{formatPrice(inv.total_inr, 'INR')}</td>
                    <td className="px-4 py-3">
                      <button
                        type="button"
                        onClick={() => toggleInvoicePaid(inv)}
                        className={`rounded-full px-2.5 py-0.5 font-semibold capitalize ${
                          inv.payment_status === 'paid'
                            ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300'
                            : 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300'
                        }`}
                      >
                        {inv.payment_status}
                      </button>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex justify-end gap-2">
                        <Link
                          href={`/admin/invoices/${inv.id}`}
                          className="rounded-lg border border-zinc-200 px-2.5 py-1 text-[11px] font-semibold hover:border-orange-600 hover:text-orange-600 dark:border-zinc-700"
                        >
                          View / Print
                        </Link>
                        <button
                          type="button"
                          onClick={() => deleteInvoice(inv.id)}
                          className="rounded-lg p-1.5 text-red-500 hover:bg-red-50 dark:hover:bg-red-950/40"
                          title="Delete invoice"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Analytics Tab */}
      {tab === 'analytics' && (
        <div className="mt-6 space-y-6">
          <div className="rounded-2xl border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900/50">
            <h2 className="text-base font-bold text-zinc-900 dark:text-white">
              Inventory Breakdown by Department
            </h2>
            <div className="mt-4 space-y-4">
              {analytics.categoryBreakdown.map((c) => {
                const pct =
                  analytics.inventoryValuationInr > 0
                    ? Math.round((c.valueInr / analytics.inventoryValuationInr) * 100)
                    : 0;
                return (
                  <div key={c.id}>
                    <div className="flex justify-between text-xs font-semibold">
                      <span>
                        {c.name} ({c.productCount} SKUs • {c.units} units)
                      </span>
                      <span>
                        {formatPrice(c.valueInr, 'INR')} ({pct}%)
                      </span>
                    </div>
                    <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-zinc-100 dark:bg-zinc-800">
                      <div
                        className="h-full rounded-full bg-orange-600"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Order Detail Modal */}
      {selectedOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-950/60 p-4">
          <div className="w-full max-w-md rounded-2xl border border-zinc-200 bg-white p-6 shadow-xl dark:border-zinc-800 dark:bg-[#09090b]">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold">Order {selectedOrder.order_number}</h2>
              <button
                type="button"
                onClick={() => setSelectedOrder(null)}
                className="rounded-lg p-1 text-zinc-500 hover:bg-zinc-100"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="mt-4 space-y-2 text-xs">
              <p><strong>Customer:</strong> {selectedOrder.customer_name}</p>
              <p><strong>Phone:</strong> {selectedOrder.customer_phone}</p>
              <p><strong>Email:</strong> {selectedOrder.customer_email}</p>
              <p>
                <strong>Address:</strong> {selectedOrder.shipping_address}, {selectedOrder.city},{' '}
                {selectedOrder.state} - {selectedOrder.pincode}
              </p>
              <p><strong>Total:</strong> {formatPrice(selectedOrder.total_inr, 'INR')}</p>
              <p><strong>Payment Status:</strong> {selectedOrder.payment_status}</p>
              {selectedOrder.razorpay_order_id && (
                <p className="font-mono"><strong>Razorpay Order:</strong> {selectedOrder.razorpay_order_id}</p>
              )}
              {selectedOrder.razorpay_payment_id && (
                <p className="font-mono"><strong>Razorpay Payment:</strong> {selectedOrder.razorpay_payment_id}</p>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Create Invoice Modal */}
      {invoiceModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-950/60 p-4">
          <form
            onSubmit={handleCreateInvoice}
            className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-zinc-200 bg-white p-6 shadow-xl dark:border-zinc-800 dark:bg-[#09090b]"
          >
            <h2 className="text-lg font-bold text-zinc-900 dark:text-white">
              Create Tax Invoice (Vertex Technologies)
            </h2>

            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-semibold">Customer Name *</label>
                <input
                  required
                  type="text"
                  value={invCustomer.customer_name}
                  onChange={(e) =>
                    setInvCustomer({ ...invCustomer, customer_name: e.target.value })
                  }
                  className="w-full rounded-xl border border-zinc-200 px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-900"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold">Phone</label>
                <input
                  type="text"
                  value={invCustomer.customer_phone}
                  onChange={(e) =>
                    setInvCustomer({ ...invCustomer, customer_phone: e.target.value })
                  }
                  className="w-full rounded-xl border border-zinc-200 px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-900"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold">Email</label>
                <input
                  type="email"
                  value={invCustomer.customer_email}
                  onChange={(e) =>
                    setInvCustomer({ ...invCustomer, customer_email: e.target.value })
                  }
                  className="w-full rounded-xl border border-zinc-200 px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-900"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold">Customer GSTIN (Optional)</label>
                <input
                  type="text"
                  value={invCustomer.customer_gstin}
                  onChange={(e) =>
                    setInvCustomer({ ...invCustomer, customer_gstin: e.target.value })
                  }
                  className="w-full rounded-xl border border-zinc-200 px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-900"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs font-semibold">Billing Address</label>
                <input
                  type="text"
                  value={invCustomer.billing_address}
                  onChange={(e) =>
                    setInvCustomer({ ...invCustomer, billing_address: e.target.value })
                  }
                  className="w-full rounded-xl border border-zinc-200 px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-900"
                />
              </div>
            </div>

            {/* Line Items */}
            <div className="mt-5">
              <div className="flex items-center justify-between">
                <label className="text-xs font-bold uppercase tracking-wider text-zinc-500">
                  Line Items
                </label>
                <button
                  type="button"
                  onClick={() =>
                    setInvItems([
                      ...invItems,
                      { name: '', sku: '', quantity: 1, unit_price_inr: 0, total_price_inr: 0 },
                    ])
                  }
                  className="text-xs font-semibold text-orange-600 hover:text-orange-700"
                >
                  + Add Row
                </button>
              </div>

              <div className="mt-2 space-y-2">
                {invItems.map((item, idx) => (
                  <div key={idx} className="grid grid-cols-12 gap-2">
                    <select
                      className="col-span-5 rounded-lg border border-zinc-200 px-2 py-1.5 text-xs dark:border-zinc-700 dark:bg-zinc-900"
                      value=""
                      onChange={(e) => {
                        const prod = products.find((p) => p.id === e.target.value);
                        if (!prod) return;
                        setInvItems((prev) =>
                          prev.map((row, i) =>
                            i === idx
                              ? {
                                  name: prod.name,
                                  sku: prod.sku,
                                  quantity: row.quantity,
                                  unit_price_inr: prod.price_inr,
                                  total_price_inr: prod.price_inr * row.quantity,
                                }
                              : row
                          )
                        );
                      }}
                    >
                      <option value="">Select product...</option>
                      {products.map((p) => (
                        <option key={p.id} value={p.id}>
                          {p.name} (₹{p.price_inr})
                        </option>
                      ))}
                    </select>
                    <input
                      required
                      type="text"
                      aria-label="Item name"
                      value={item.name}
                      onChange={(e) =>
                        setInvItems((prev) =>
                          prev.map((r, i) => (i === idx ? { ...r, name: e.target.value } : r))
                        )
                      }
                      className="col-span-3 rounded-lg border border-zinc-200 px-2 py-1.5 text-xs dark:border-zinc-700 dark:bg-zinc-900"
                    />
                    <input
                      required
                      type="number"
                      min={1}
                      aria-label="Quantity"
                      value={item.quantity}
                      onChange={(e) => {
                        const q = Math.max(1, Number(e.target.value));
                        setInvItems((prev) =>
                          prev.map((r, i) =>
                            i === idx ? { ...r, quantity: q, total_price_inr: q * r.unit_price_inr } : r
                          )
                        );
                      }}
                      className="col-span-2 rounded-lg border border-zinc-200 px-2 py-1.5 text-xs dark:border-zinc-700 dark:bg-zinc-900"
                    />
                    <input
                      required
                      type="number"
                      min={0}
                      aria-label="Unit price"
                      value={item.unit_price_inr}
                      onChange={(e) => {
                        const rate = Math.max(0, Number(e.target.value));
                        setInvItems((prev) =>
                          prev.map((r, i) =>
                            i === idx ? { ...r, unit_price_inr: rate, total_price_inr: r.quantity * rate } : r
                          )
                        );
                      }}
                      className="col-span-2 rounded-lg border border-zinc-200 px-2 py-1.5 text-xs dark:border-zinc-700 dark:bg-zinc-900"
                    />
                  </div>
                ))}
              </div>
            </div>

            <div className="mt-4 grid gap-3 sm:grid-cols-4">
              <div>
                <label className="mb-1 block text-xs font-semibold">Discount (₹)</label>
                <input
                  type="number"
                  min={0}
                  value={invCustomer.discount_inr}
                  onChange={(e) =>
                    setInvCustomer({ ...invCustomer, discount_inr: Number(e.target.value) })
                  }
                  className="w-full rounded-xl border border-zinc-200 px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-900"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold">Shipping (₹)</label>
                <input
                  type="number"
                  min={0}
                  value={invCustomer.shipping_inr}
                  onChange={(e) =>
                    setInvCustomer({ ...invCustomer, shipping_inr: Number(e.target.value) })
                  }
                  className="w-full rounded-xl border border-zinc-200 px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-900"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold">Method</label>
                <select
                  value={invCustomer.payment_method}
                  onChange={(e) =>
                    setInvCustomer({ ...invCustomer, payment_method: e.target.value })
                  }
                  className="w-full rounded-xl border border-zinc-200 px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-900"
                >
                  <option value="cash">Cash</option>
                  <option value="upi">UPI</option>
                  <option value="card">Card</option>
                  <option value="bank_transfer">Bank Transfer</option>
                  <option value="razorpay">Razorpay</option>
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold">Status</label>
                <select
                  value={invCustomer.payment_status}
                  onChange={(e) =>
                    setInvCustomer({
                      ...invCustomer,
                      payment_status: e.target.value as 'paid' | 'unpaid',
                    })
                  }
                  className="w-full rounded-xl border border-zinc-200 px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-900"
                >
                  <option value="paid">Paid</option>
                  <option value="unpaid">Unpaid</option>
                </select>
              </div>
            </div>

            <div className="mt-6 flex justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setInvoiceModalOpen(false)}
                className="rounded-xl border border-zinc-200 px-4 py-2 text-xs font-semibold dark:border-zinc-700"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={savingInvoice}
                className="rounded-xl bg-orange-600 px-5 py-2 text-xs font-semibold text-white hover:bg-orange-700 disabled:opacity-50"
              >
                {savingInvoice ? 'Creating...' : 'Save Invoice'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Add/Edit Product Modal */}
      {editingProduct && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-950/60 p-4">
          <form
            onSubmit={handleSaveProduct}
            className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-zinc-200 bg-white p-6 shadow-xl dark:border-zinc-800 dark:bg-[#09090b]"
          >
            <h2 className="text-lg font-bold text-zinc-900 dark:text-white">
              {editingProduct.id ? 'Edit Product' : 'Add Product'}
            </h2>

            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs font-semibold">Name</label>
                <input
                  required
                  type="text"
                  value={editingProduct.name || ''}
                  onChange={(e) =>
                    setEditingProduct({ ...editingProduct, name: e.target.value })
                  }
                  className="w-full rounded-xl border border-zinc-200 px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-900"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold">SKU</label>
                <input
                  required
                  type="text"
                  value={editingProduct.sku || ''}
                  onChange={(e) =>
                    setEditingProduct({ ...editingProduct, sku: e.target.value })
                  }
                  className="w-full rounded-xl border border-zinc-200 px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-900"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold">Brand</label>
                <input
                  type="text"
                  value={editingProduct.brand || ''}
                  onChange={(e) =>
                    setEditingProduct({ ...editingProduct, brand: e.target.value })
                  }
                  className="w-full rounded-xl border border-zinc-200 px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-900"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold">Category</label>
                <select
                  value={editingProduct.category_id || ''}
                  onChange={(e) =>
                    setEditingProduct({ ...editingProduct, category_id: e.target.value })
                  }
                  className="w-full rounded-xl border border-zinc-200 px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-900"
                >
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold">Price (INR)</label>
                <input
                  required
                  type="number"
                  min={0}
                  value={editingProduct.price_inr ?? 0}
                  onChange={(e) =>
                    setEditingProduct({
                      ...editingProduct,
                      price_inr: Number(e.target.value),
                    })
                  }
                  className="w-full rounded-xl border border-zinc-200 px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-900"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold">Stock</label>
                <input
                  required
                  type="number"
                  min={0}
                  value={editingProduct.stock ?? 0}
                  onChange={(e) =>
                    setEditingProduct({
                      ...editingProduct,
                      stock: Number(e.target.value),
                    })
                  }
                  className="w-full rounded-xl border border-zinc-200 px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-900"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold">Low Stock Threshold</label>
                <input
                  type="number"
                  min={0}
                  value={editingProduct.low_stock_threshold ?? 5}
                  onChange={(e) =>
                    setEditingProduct({
                      ...editingProduct,
                      low_stock_threshold: Number(e.target.value),
                    })
                  }
                  className="w-full rounded-xl border border-zinc-200 px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-900"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs font-semibold">Product Image</label>
                <div className="flex items-center gap-3">
                  <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-zinc-200 px-3 py-2 text-xs font-semibold hover:bg-zinc-50 dark:border-zinc-700 dark:hover:bg-zinc-800">
                    <Upload className="h-3.5 w-3.5" />
                    {uploading ? 'Uploading...' : 'Upload Image'}
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => {
                        const f = e.target.files?.[0];
                        if (f) handleImageUpload(f);
                      }}
                    />
                  </label>
                  {editingProduct.image_url && (
                    <span className="truncate text-xs text-emerald-600">
                      Image attached
                    </span>
                  )}
                </div>
              </div>

              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs font-semibold">Description</label>
                <textarea
                  rows={3}
                  value={editingProduct.description || ''}
                  onChange={(e) =>
                    setEditingProduct({
                      ...editingProduct,
                      description: e.target.value,
                    })
                  }
                  className="w-full rounded-xl border border-zinc-200 px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-900"
                />
              </div>

              <label className="flex items-center gap-2 text-xs font-medium">
                <input
                  type="checkbox"
                  checked={editingProduct.is_active ?? true}
                  onChange={(e) =>
                    setEditingProduct({
                      ...editingProduct,
                      is_active: e.target.checked,
                    })
                  }
                />
                Visible in store
              </label>

              <label className="flex items-center gap-2 text-xs font-medium">
                <input
                  type="checkbox"
                  checked={editingProduct.is_featured ?? false}
                  onChange={(e) =>
                    setEditingProduct({
                      ...editingProduct,
                      is_featured: e.target.checked,
                    })
                  }
                />
                Featured on home page
              </label>
            </div>

            <div className="mt-6 flex justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setEditingProduct(null)}
                className="rounded-xl border border-zinc-200 px-4 py-2 text-xs font-semibold dark:border-zinc-700"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className="rounded-xl bg-orange-600 px-5 py-2 text-xs font-semibold text-white hover:bg-orange-700 disabled:opacity-50"
              >
                {saving ? 'Saving...' : 'Save Product'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
