import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Cog } from 'lucide-react';
import { api } from '../services/api';
import type { ApiResponse, AuthResponse } from '../types';
import { useAuthStore } from '../store/useAuthStore';

export default function RegisterPage() {
  const [form, setForm] = useState({ fullName: '', email: '', phone: '', companyName: '', password: '' });
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const setAuth = useAuthStore((s) => s.setAuth);
  const navigate = useNavigate();

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const res = await api.post<ApiResponse<AuthResponse>>('/auth/register', form);
      setAuth(res.data.data.accessToken, res.data.data.user);
      navigate('/account');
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
          <h1 className="text-2xl font-bold">Create Account</h1>
        </div>
        {error && <div className="mb-4 rounded-md bg-rose-50 border border-rose-200 p-3 text-sm text-rose-700">{error}</div>}
        <form onSubmit={onSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-steel-600 mb-1">Full Name *</label>
            <input required value={form.fullName} onChange={(e) => setForm({ ...form, fullName: e.target.value })} className="w-full rounded-md border border-steel-300 px-3 py-2 text-sm" />
          </div>
          <div>
            <label className="block text-xs font-semibold text-steel-600 mb-1">Email *</label>
            <input required type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="w-full rounded-md border border-steel-300 px-3 py-2 text-sm" />
          </div>
          <div>
            <label className="block text-xs font-semibold text-steel-600 mb-1">Company Name</label>
            <input value={form.companyName} onChange={(e) => setForm({ ...form, companyName: e.target.value })} className="w-full rounded-md border border-steel-300 px-3 py-2 text-sm" />
          </div>
          <div>
            <label className="block text-xs font-semibold text-steel-600 mb-1">Phone</label>
            <input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className="w-full rounded-md border border-steel-300 px-3 py-2 text-sm" />
          </div>
          <div>
            <label className="block text-xs font-semibold text-steel-600 mb-1">Password (min 8 chars) *</label>
            <input required minLength={8} type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} className="w-full rounded-md border border-steel-300 px-3 py-2 text-sm" />
          </div>
          <button type="submit" disabled={loading} className="w-full rounded-md bg-brand-600 py-2.5 text-sm font-semibold text-white hover:bg-brand-500 disabled:opacity-60">
            {loading ? 'Creating account...' : 'Register'}
          </button>
        </form>
        <p className="mt-5 text-center text-sm text-steel-600">
          Already registered? <Link to="/login" className="font-semibold text-brand-600 hover:underline">Sign In</Link>
        </p>
      </div>
    </div>
  );
}
