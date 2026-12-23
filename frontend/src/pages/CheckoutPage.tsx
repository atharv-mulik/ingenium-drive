import { useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, ShieldAlert } from 'lucide-react';
import { api } from '../services/api';
import type { ApiResponse, OrderDto } from '../types';
import { useAuthStore } from '../store/useAuthStore';
import { useCartStore } from '../store/useCartStore';
import { formatINR } from '../utils/format';

export default function CheckoutPage() {
  const user = useAuthStore((s) => s.user);
  const { cart, fetchCart } = useCartStore();
  const [form, setForm] = useState({
    customerName: user?.fullName || '',
    customerEmail: user?.email || '',
    customerPhone: user?.phone || '',
    companyName: user?.companyName || '',
    gstNumber: '',
    billingAddress: '',
    shippingAddress: '',
    notes: '',
  });
  const [order, setOrder] = useState<OrderDto | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const res = await api.post<ApiResponse<OrderDto>>('/orders/checkout', {
        ...form,
        paymentMethod: 'MOCK_RAZORPAY',
      });
      setOrder(res.data.data);
      await fetchCart();
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setLoading(false);
    }
  };

  if (order) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16 text-center space-y-4">
        <CheckCircle2 className="h-12 w-12 text-emerald-600 mx-auto" />
        <h1 className="text-3xl font-bold text-navy-900">Order Confirmed</h1>
        <p className="font-mono text-sm font-semibold text-brand-700">Order Number: {order.orderNumber}</p>
        <p className="text-sm text-steel-600">Total: {formatINR(order.totalAmount)} (Development mock payment)</p>
        <Link to="/account" className="inline-block rounded-md bg-brand-600 px-6 py-2.5 text-sm font-semibold text-white">
          View in Customer Portal
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8">
      <h1 className="text-3xl font-bold text-navy-900 mb-6">Checkout</h1>
      <div className="mb-6 flex items-start gap-2.5 rounded-lg border border-amber-200 bg-amber-50 p-3.5 text-xs text-amber-800">
        <ShieldAlert className="h-4 w-4 shrink-0 mt-0.5" />
        <span>
          Development mode: Payment processing uses a safe mock Razorpay adapter. No real charges are made.
        </span>
      </div>

      <form onSubmit={onSubmit} className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        <div className="lg:col-span-8 rounded-xl border border-steel-200 bg-white p-6 space-y-4">
          {error && <div className="rounded-md bg-rose-50 border border-rose-200 p-3 text-sm text-rose-700">{error}</div>}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold text-steel-600 mb-1">Full Name *</label>
              <input required value={form.customerName} onChange={(e) => setForm({ ...form, customerName: e.target.value })} className="w-full rounded-md border border-steel-300 px-3 py-2 text-sm" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-steel-600 mb-1">Email *</label>
              <input required type="email" value={form.customerEmail} onChange={(e) => setForm({ ...form, customerEmail: e.target.value })} className="w-full rounded-md border border-steel-300 px-3 py-2 text-sm" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-steel-600 mb-1">Phone *</label>
              <input required value={form.customerPhone} onChange={(e) => setForm({ ...form, customerPhone: e.target.value })} className="w-full rounded-md border border-steel-300 px-3 py-2 text-sm" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-steel-600 mb-1">Company / GST (optional)</label>
              <input value={form.gstNumber} onChange={(e) => setForm({ ...form, gstNumber: e.target.value })} placeholder="GSTIN" className="w-full rounded-md border border-steel-300 px-3 py-2 text-sm" />
            </div>
          </div>
          <div>
            <label className="block text-xs font-semibold text-steel-600 mb-1">Billing Address *</label>
            <textarea required rows={2} value={form.billingAddress} onChange={(e) => setForm({ ...form, billingAddress: e.target.value })} className="w-full rounded-md border border-steel-300 px-3 py-2 text-sm" />
          </div>
          <div>
            <label className="block text-xs font-semibold text-steel-600 mb-1">Shipping Address *</label>
            <textarea required rows={2} value={form.shippingAddress} onChange={(e) => setForm({ ...form, shippingAddress: e.target.value })} className="w-full rounded-md border border-steel-300 px-3 py-2 text-sm" />
          </div>
          <div>
            <label className="block text-xs font-semibold text-steel-600 mb-1">Order Notes</label>
            <textarea rows={2} value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} className="w-full rounded-md border border-steel-300 px-3 py-2 text-sm" />
          </div>
        </div>

        <div className="lg:col-span-4 rounded-xl border border-steel-200 bg-white p-6 space-y-4 h-fit">
          <h2 className="text-lg font-bold text-navy-900">Summary ({cart.itemCount} items)</h2>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between"><span>Subtotal</span><span className="font-mono">{formatINR(cart.subtotal)}</span></div>
            <div className="flex justify-between"><span>GST (18%)</span><span className="font-mono">{formatINR(cart.estimatedGst)}</span></div>
            <div className="flex justify-between border-t border-steel-200 pt-2 font-bold text-navy-900">
              <span>Total</span><span className="font-mono">{formatINR(cart.estimatedTotal)}</span>
            </div>
          </div>
          <button
            type="submit"
            disabled={loading || cart.items.length === 0}
            className="w-full rounded-md bg-brand-600 py-3 text-sm font-semibold text-white hover:bg-brand-500 disabled:opacity-50"
          >
            {loading ? 'Processing...' : 'Place Order (Mock Payment)'}
          </button>
        </div>
      </form>
    </div>
  );
}
