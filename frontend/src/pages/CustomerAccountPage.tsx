import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Bookmark, FileText, Package, User } from 'lucide-react';
import { api } from '../services/api';
import type { ApiResponse, OrderDto, ProductCard as ProductCardType, QuotationDto, RfqDto } from '../types';
import { useAuthStore } from '../store/useAuthStore';
import { formatINR, prettyStatus, statusBadgeClass } from '../utils/format';

export default function CustomerAccountPage() {
  const user = useAuthStore((s) => s.user);
  const qc = useQueryClient();
  const [tab, setTab] = useState<'orders' | 'rfqs' | 'quotations' | 'saved'>('orders');

  const { data: orders = [] } = useQuery({
    queryKey: ['my-orders'],
    queryFn: async () => (await api.get<ApiResponse<OrderDto[]>>('/orders/my')).data.data,
    enabled: !!user,
  });

  const { data: rfqs = [] } = useQuery({
    queryKey: ['my-rfqs'],
    queryFn: async () => (await api.get<ApiResponse<RfqDto[]>>('/rfqs/my')).data.data,
    enabled: !!user,
  });

  const { data: quotations = [] } = useQuery({
    queryKey: ['my-quotations'],
    queryFn: async () => (await api.get<ApiResponse<QuotationDto[]>>('/quotations/my')).data.data,
    enabled: !!user,
  });

  const { data: saved = [] } = useQuery({
    queryKey: ['my-saved'],
    queryFn: async () => (await api.get<ApiResponse<ProductCardType[]>>('/saved-products')).data.data,
    enabled: !!user,
  });

  const respondQuotation = async (id: number, action: 'ACCEPTED' | 'REJECTED') => {
    await api.post(`/quotations/${id}/respond`, { action });
    qc.invalidateQueries({ queryKey: ['my-quotations'] });
    qc.invalidateQueries({ queryKey: ['my-rfqs'] });
  };

  if (!user) {
    return (
      <div className="mx-auto max-w-xl px-4 py-20 text-center space-y-4">
        <h1 className="text-2xl font-bold text-navy-900">Customer Portal</h1>
        <p className="text-sm text-steel-600">Sign in to manage orders, RFQs, quotations, and saved products.</p>
        <Link to="/login" className="inline-block rounded-md bg-brand-600 px-6 py-2.5 text-sm font-semibold text-white">Sign In</Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-xl bg-navy-900 p-6 text-white">
        <div className="flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-brand-500/20 text-brand-300">
            <User className="h-6 w-6" />
          </div>
          <div>
            <h1 className="text-xl font-bold">{user.fullName}</h1>
            <p className="text-xs text-steel-400">{user.email}{user.companyName ? ` · ${user.companyName}` : ''}</p>
          </div>
        </div>
        <Link to="/rfq" className="rounded-md bg-brand-600 px-4 py-2 text-sm font-semibold text-white hover:bg-brand-500">
          Submit New RFQ
        </Link>
      </div>

      <div className="mb-6 flex flex-wrap gap-2 border-b border-steel-200 pb-3">
        {[
          { id: 'orders', label: `Orders (${orders.length})`, icon: Package },
          { id: 'rfqs', label: `RFQs (${rfqs.length})`, icon: FileText },
          { id: 'quotations', label: `Quotations (${quotations.length})`, icon: FileText },
          { id: 'saved', label: `Saved (${saved.length})`, icon: Bookmark },
        ].map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id as typeof tab)}
            className={`inline-flex items-center gap-1.5 rounded-md px-3.5 py-2 text-sm font-semibold ${
              tab === t.id ? 'bg-brand-600 text-white' : 'bg-white border border-steel-200 text-steel-700'
            }`}
          >
            <t.icon className="h-4 w-4" /> {t.label}
          </button>
        ))}
      </div>

      {tab === 'orders' && (
        <div className="space-y-4">
          {orders.length === 0 ? (
            <p className="text-sm text-steel-500">No orders placed yet.</p>
          ) : (
            orders.map((o) => (
              <div key={o.id} className="rounded-xl border border-steel-200 bg-white p-5">
                <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                  <div>
                    <span className="font-mono text-sm font-bold text-navy-900">{o.orderNumber}</span>
                    <span className="ml-3 text-xs text-steel-500">{new Date(o.createdAt).toLocaleDateString()}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className={`rounded border px-2 py-0.5 text-[11px] font-semibold ${statusBadgeClass(o.orderStatus)}`}>{prettyStatus(o.orderStatus)}</span>
                    <span className="font-mono font-bold text-navy-900">{formatINR(o.totalAmount)}</span>
                  </div>
                </div>
                <div className="text-xs text-steel-600 space-y-1">
                  {o.items.map((i) => (
                    <div key={i.id} className="flex justify-between">
                      <span>{i.productName} ({i.sku}) × {i.quantity}</span>
                      <span className="font-mono">{formatINR(i.lineTotal)}</span>
                    </div>
                  ))}
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {tab === 'rfqs' && (
        <div className="space-y-4">
          {rfqs.length === 0 ? (
            <p className="text-sm text-steel-500">No RFQs submitted yet.</p>
          ) : (
            rfqs.map((r) => (
              <div key={r.id} className="rounded-xl border border-steel-200 bg-white p-5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-mono text-sm font-bold text-navy-900">{r.rfqNumber}</span>
                  <span className={`rounded border px-2 py-0.5 text-[11px] font-semibold ${statusBadgeClass(r.status)}`}>{prettyStatus(r.status)}</span>
                </div>
                <p className="mt-2 text-sm text-steel-700">{r.applicationSummary}</p>
              </div>
            ))
          )}
        </div>
      )}

      {tab === 'quotations' && (
        <div className="space-y-4">
          {quotations.length === 0 ? (
            <p className="text-sm text-steel-500">No quotations received yet.</p>
          ) : (
            quotations.map((q) => (
              <div key={q.id} className="rounded-xl border border-steel-200 bg-white p-5 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <span className="font-mono text-sm font-bold text-navy-900">{q.quotationNumber}</span>
                    <span className="ml-2 text-xs text-steel-500">for {q.rfqNumber}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className={`rounded border px-2 py-0.5 text-[11px] font-semibold ${statusBadgeClass(q.status)}`}>{prettyStatus(q.status)}</span>
                    <span className="font-mono font-bold text-navy-900">{formatINR(q.totalAmount)}</span>
                  </div>
                </div>
                <div className="text-xs text-steel-600 space-y-1">
                  {q.items.map((i) => (
                    <div key={i.id} className="flex justify-between">
                      <span>{i.description} × {i.quantity}</span>
                      <span className="font-mono">{formatINR(i.lineTotal)}</span>
                    </div>
                  ))}
                </div>
                {q.status === 'SENT' && (
                  <div className="flex gap-2 pt-2">
                    <button onClick={() => respondQuotation(q.id, 'ACCEPTED')} className="rounded-md bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white">Accept Quotation</button>
                    <button onClick={() => respondQuotation(q.id, 'REJECTED')} className="rounded-md border border-rose-300 px-3 py-1.5 text-xs font-semibold text-rose-700">Reject</button>
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      )}

      {tab === 'saved' && (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {saved.length === 0 ? (
            <p className="text-sm text-steel-500">No saved products yet.</p>
          ) : (
            saved.map((p) => (
              <Link key={p.id} to={`/products/${p.slug}`} className="rounded-xl border border-steel-200 bg-white p-4 hover:border-brand-500">
                <p className="font-mono text-xs text-steel-500">{p.sku}</p>
                <p className="font-bold text-navy-900">{p.name}</p>
                <p className="text-sm font-semibold text-brand-700 mt-1">{formatINR(p.basePrice)}</p>
              </Link>
            ))
          )}
        </div>
      )}
    </div>
  );
}
