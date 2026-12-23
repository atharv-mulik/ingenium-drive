import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Cog } from 'lucide-react';
import { api } from '../services/api';
import type { ApiResponse, AuthResponse } from '../types';
import { useAuthStore } from '../store/useAuthStore';
import { useCartStore } from '../store/useCartStore';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const setAuth = useAuthStore((s) => s.setAuth);
  const fetchCart = useCartStore((s) => s.fetchCart);
  const navigate = useNavigate();

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const res = await api.post<ApiResponse<AuthResponse>>('/auth/login', { email, password });
      setAuth(res.data.data.accessToken, res.data.data.user);
      await fetchCart();
      const roles = res.data.data.user.roles;
      navigate(roles.some((r) => r === 'ADMIN' || r === 'SUPER_ADMIN' || r === 'SALES') ? '/admin' : '/account');
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-md px-4 py-16">
      <div className="rounded-xl border border-steel-200 bg-white p-8 shadow-sm">
        <div className="flex items-center gap-2 text-navy-900 mb-6">
          <Cog className="h-6 w-6 text-brand-600" />
          <h1 className="text-2xl font-bold">Sign In</h1>
        </div>
        {error && <div className="mb-4 rounded-md bg-rose-50 border border-rose-200 p-3 text-sm text-rose-700">{error}</div>}
        <form onSubmit={onSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-steel-600 mb-1">Email</label>
            <input required type="email" value={email} onChange={(e) => setEmail(e.target.value)} className="w-full rounded-md border border-steel-300 px-3 py-2 text-sm" />
          </div>
          <div>
            <label className="block text-xs font-semibold text-steel-600 mb-1">Password</label>
            <input required type="password" value={password} onChange={(e) => setPassword(e.target.value)} className="w-full rounded-md border border-steel-300 px-3 py-2 text-sm" />
          </div>
          <button type="submit" disabled={loading} className="w-full rounded-md bg-brand-600 py-2.5 text-sm font-semibold text-white hover:bg-brand-500 disabled:opacity-60">
            {loading ? 'Signing in...' : 'Sign In'}
          </button>
        </form>
        <p className="mt-5 text-center text-sm text-steel-600">
          New customer? <Link to="/register" className="font-semibold text-brand-600 hover:underline">Create an account</Link>
        </p>
        <div className="mt-6 rounded-md bg-steel-50 border border-steel-200 p-3 text-[11px] text-steel-600 space-y-1">
          <p className="font-semibold text-navy-900">Development Demo Accounts:</p>
          <p className="font-mono">Admin: admin@ingeniumdrives.in / Admin@12345</p>
          <p className="font-mono">Sales: sales@ingeniumdrives.in / Sales@12345</p>
          <p className="font-mono">Customer: customer@example.com / Customer@12345</p>
        </div>
      </div>
    </div>
  );
}
