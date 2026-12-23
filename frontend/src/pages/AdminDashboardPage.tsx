import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { BarChart3, FileText, Package, ShieldCheck, ShoppingBag, Users } from 'lucide-react';
import { api } from '../services/api';
import type { ApiResponse, OrderDto, PageResponse, ProductCard, RfqDto, UserSummary } from '../types';
import { useAuthStore } from '../store/useAuthStore';
import { formatINR, prettyStatus, statusBadgeClass } from '../utils/format';

interface DashboardMetrics {
  totalProducts: number;
  totalCustomers: number;
  totalOrders: number;
  totalSales: number;
  pendingOrders: number;
  newRfqs: number;
  pendingQuotations: number;
}

export default function AdminDashboardPage() {
  const { user, isStaff } = useAuthStore();
  const qc = useQueryClient();
  const [tab, setTab] = useState<'overview' | 'products' | 'orders' | 'rfqs' | 'users'>('overview');
  const [quoteModalRfq, setQuoteModalRfq] = useState<RfqDto | null>(null);
  const [quotePrice, setQuotePrice] = useState('4500');
  const [quoteQty, setQuoteQty] = useState('1');
  const [quoteDesc, setQuoteDesc] = useState('');

  const { data: metrics } = useQuery({
    queryKey: ['admin-dashboard'],
    queryFn: async () => (await api.get<ApiResponse<DashboardMetrics>>('/admin/analytics/dashboard')).data.data,
    enabled: !!user && isStaff(),
  });

  const { data: productsPage } = useQuery({
    queryKey: ['admin-products'],
    queryFn: async () => (await api.get<ApiResponse<PageResponse<ProductCard>>>('/admin/products')).data.data,
    enabled: !!user && isStaff() && tab === 'products',
  });

  const { data: ordersPage } = useQuery({
    queryKey: ['admin-orders'],
    queryFn: async () => (await api.get<ApiResponse<PageResponse<OrderDto>>>('/admin/orders')).data.data,
    enabled: !!user && isStaff() && tab === 'orders',
  });

  const { data: rfqsPage } = useQuery({
    queryKey: ['admin-rfqs'],
    queryFn: async () => (await api.get<ApiResponse<PageResponse<RfqDto>>>('/admin/rfqs')).data.data,
    enabled: !!user && isStaff() && tab === 'rfqs',
  });

  const { data: users = [] } = useQuery({
    queryKey: ['admin-users'],
    queryFn: async () => (await api.get<ApiResponse<UserSummary[]>>('/admin/users')).data.data,
    enabled: !!user && isStaff() && tab === 'users',
  });

  const updateOrderStatus = async (id: number, status: string) => {
    await api.patch(`/admin/orders/${id}/status`, { status });
    qc.invalidateQueries({ queryKey: ['admin-orders'] });
    qc.invalidateQueries({ queryKey: ['admin-dashboard'] });
  };

  const updateRfqStatus = async (id: number, status: string) => {
    await api.patch(`/admin/rfqs/${id}/status`, { status });
    qc.invalidateQueries({ queryKey: ['admin-rfqs'] });
    qc.invalidateQueries({ queryKey: ['admin-dashboard'] });
  };

  const sendQuotation = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!quoteModalRfq) return;
    await api.post('/admin/quotations', {
      rfqId: quoteModalRfq.id,
      taxPercent: 18,
      discountAmount: 0,
      items: [
        {
          description: quoteDesc || quoteModalRfq.applicationSummary.slice(0, 80),
          sku: quoteModalRfq.items?.[0]?.sku || 'CUSTOM',
          quantity: Number(quoteQty),
          unitPrice: Number(quotePrice),
        },
      ],
    });
    setQuoteModalRfq(null);
    qc.invalidateQueries({ queryKey: ['admin-rfqs'] });
    qc.invalidateQueries({ queryKey: ['admin-dashboard'] });
  };

  if (!user || !isStaff()) {
    return (
      <div className="mx-auto max-w-xl px-4 py-20 text-center space-y-4">
        <ShieldCheck className="h-10 w-10 text-rose-500 mx-auto" />
        <h1 className="text-2xl font-bold text-navy-900">Admin Access Required</h1>
        <p className="text-sm text-steel-600">Sign in with an Admin or Sales Engineering account.</p>
        <Link to="/login" className="inline-block rounded-md bg-brand-600 px-6 py-2.5 text-sm font-semibold text-white">Sign In</Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="font-mono text-xs uppercase tracking-widest text-brand-600">Administration</p>
          <h1 className="text-3xl font-bold text-navy-900">Ingenium Drives Control Panel</h1>
        </div>
        <div className="flex flex-wrap gap-2">
          {[
            { id: 'overview', label: 'Overview', icon: BarChart3 },
            { id: 'products', label: 'Products', icon: Package },
            { id: 'orders', label: 'Orders', icon: ShoppingBag },
            { id: 'rfqs', label: 'RFQs & Quotes', icon: FileText },
            { id: 'users', label: 'Users', icon: Users },
          ].map((t) => (
            <button
              key={t.id}
              onClick={() => setTab(t.id as typeof tab)}
              className={`inline-flex items-center gap-1.5 rounded-md px-3.5 py-2 text-sm font-semibold ${
                tab === t.id ? 'bg-navy-900 text-white' : 'bg-white border border-steel-200 text-steel-700 hover:border-brand-400'
              }`}
            >
              <t.icon className="h-4 w-4" /> {t.label}
            </button>
          ))}
        </div>
      </div>

      {tab === 'overview' && metrics && (
        <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
          {[
            ['Total Products', metrics.totalProducts],
            ['Total Users', metrics.totalCustomers],
            ['Total Orders', metrics.totalOrders],
            ['Total Sales', formatINR(metrics.totalSales)],
            ['Pending Orders', metrics.pendingOrders],
            ['New RFQs', metrics.newRfqs],
            ['Pending Quotations', metrics.pendingQuotations],
          ].map(([label, val]) => (
            <div key={String(label)} className="rounded-xl border border-steel-200 bg-white p-5">
              <p className="text-xs font-semibold uppercase tracking-wide text-steel-500">{label}</p>
              <p className="mt-2 text-2xl font-extrabold text-navy-900 font-mono">{val}</p>
            </div>
          ))}
        </div>
      )}

      {tab === 'products' && productsPage && (
        <div className="overflow-x-auto rounded-xl border border-steel-200 bg-white">
          <table className="w-full text-left text-sm">
            <thead className="bg-steel-50 border-b border-steel-200 text-xs uppercase text-steel-500">
              <tr>
                <th className="px-4 py-3">SKU</th>
                <th className="px-4 py-3">Name</th>
                <th className="px-4 py-3">Category</th>
                <th className="px-4 py-3">Price</th>
                <th className="px-4 py-3">Stock</th>
                <th className="px-4 py-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-steel-100">
              {productsPage.content.map((p) => (
                <tr key={p.id}>
                  <td className="px-4 py-3 font-mono text-xs">{p.sku}</td>
                  <td className="px-4 py-3 font-semibold text-navy-900">{p.name}</td>
                  <td className="px-4 py-3 text-steel-600">{p.categoryName}</td>
                  <td className="px-4 py-3 font-mono">{formatINR(p.basePrice)}</td>
                  <td className="px-4 py-3 font-mono">{p.stockAvailable}</td>
                  <td className="px-4 py-3">
                    <span className={`rounded border px-2 py-0.5 text-[11px] font-semibold ${statusBadgeClass(p.availabilityStatus)}`}>
                      {prettyStatus(p.availabilityStatus)}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {tab === 'orders' && ordersPage && (
        <div className="space-y-4">
          {ordersPage.content.map((o) => (
            <div key={o.id} className="rounded-xl border border-steel-200 bg-white p-5 flex flex-wrap items-center justify-between gap-4">
              <div>
                <p className="font-mono text-sm font-bold text-navy-900">{o.orderNumber} · {formatINR(o.totalAmount)}</p>
                <p className="text-xs text-steel-600">{o.customerName} ({o.customerEmail})</p>
              </div>
              <div className="flex items-center gap-2">
                <span className={`rounded border px-2 py-0.5 text-[11px] font-semibold ${statusBadgeClass(o.orderStatus)}`}>{prettyStatus(o.orderStatus)}</span>
                <select
                  value={o.orderStatus}
                  onChange={(e) => updateOrderStatus(o.id, e.target.value)}
                  className="rounded border border-steel-300 px-2 py-1 text-xs"
                >
                  {['PENDING', 'CONFIRMED', 'PROCESSING', 'SHIPPED', 'DELIVERED', 'CANCELLED'].map((s) => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>
              </div>
            </div>
          ))}
        </div>
      )}

      {tab === 'rfqs' && rfqsPage && (
        <div className="space-y-4">
          {rfqsPage.content.map((r) => (
            <div key={r.id} className="rounded-xl border border-steel-200 bg-white p-5 space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <span className="font-mono text-sm font-bold text-navy-900">{r.rfqNumber}</span>
                  <span className="ml-2 text-xs text-steel-500">{r.contactName} ({r.contactEmail})</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className={`rounded border px-2 py-0.5 text-[11px] font-semibold ${statusBadgeClass(r.status)}`}>{prettyStatus(r.status)}</span>
                  <select value={r.status} onChange={(e) => updateRfqStatus(r.id, e.target.value)} className="rounded border border-steel-300 px-2 py-1 text-xs">
                    {['NEW', 'UNDER_REVIEW', 'IN_PROGRESS', 'QUOTATION_SENT', 'ACCEPTED', 'REJECTED', 'CLOSED'].map((s) => (
                      <option key={s} value={s}>{s}</option>
                    ))}
                  </select>
                  <button
                    onClick={() => {
                      setQuoteModalRfq(r);
                      setQuoteDesc(r.items?.[0]?.productName || r.applicationSummary.slice(0, 60));
                    }}
                    className="rounded bg-brand-600 px-3 py-1 text-xs font-semibold text-white hover:bg-brand-500"
                  >
                    Create Quotation
                  </button>
                </div>
              </div>
              <p className="text-sm text-steel-700">{r.applicationSummary}</p>
            </div>
          ))}
        </div>
      )}

      {tab === 'users' && (
        <div className="overflow-x-auto rounded-xl border border-steel-200 bg-white">
          <table className="w-full text-left text-sm">
            <thead className="bg-steel-50 border-b border-steel-200 text-xs uppercase text-steel-500">
              <tr>
                <th className="px-4 py-3">Name</th>
                <th className="px-4 py-3">Email</th>
                <th className="px-4 py-3">Roles</th>
                <th className="px-4 py-3">Active</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-steel-100">
              {users.map((u) => (
                <tr key={u.id}>
                  <td className="px-4 py-3 font-semibold text-navy-900">{u.fullName}</td>
                  <td className="px-4 py-3 font-mono text-xs">{u.email}</td>
                  <td className="px-4 py-3 text-xs">{u.roles.join(', ')}</td>
                  <td className="px-4 py-3 text-xs">{u.active ? 'Active' : 'Disabled'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {quoteModalRfq && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <form onSubmit={sendQuotation} className="w-full max-w-md rounded-xl bg-white p-6 space-y-4 shadow-2xl">
            <h2 className="text-lg font-bold text-navy-900">Send Quotation for {quoteModalRfq.rfqNumber}</h2>
            <div>
              <label className="block text-xs font-semibold text-steel-600 mb-1">Line Item Description</label>
              <input required value={quoteDesc} onChange={(e) => setQuoteDesc(e.target.value)} className="w-full rounded border border-steel-300 px-3 py-2 text-sm" />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-steel-600 mb-1">Quantity</label>
                <input required type="number" min={1} value={quoteQty} onChange={(e) => setQuoteQty(e.target.value)} className="w-full rounded border border-steel-300 px-3 py-2 text-sm" />
              </div>
              <div>
                <label className="block text-xs font-semibold text-steel-600 mb-1">Unit Price (INR)</label>
                <input required type="number" min={1} value={quotePrice} onChange={(e) => setQuotePrice(e.target.value)} className="w-full rounded border border-steel-300 px-3 py-2 text-sm" />
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button type="button" onClick={() => setQuoteModalRfq(null)} className="rounded border border-steel-300 px-4 py-2 text-xs font-semibold">Cancel</button>
              <button type="submit" className="rounded bg-brand-600 px-4 py-2 text-xs font-semibold text-white">Send Quotation</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
