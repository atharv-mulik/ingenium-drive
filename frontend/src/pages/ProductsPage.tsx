import { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { Search, SlidersHorizontal, X } from 'lucide-react';
import { api } from '../services/api';
import type { ApiResponse, Category, PageResponse, ProductCard as ProductCardType } from '../types';
import ProductCard from '../components/ProductCard';
import { useAuthStore } from '../store/useAuthStore';
import { useCartStore } from '../store/useCartStore';

export default function ProductsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  const user = useAuthStore((s) => s.user);
  const addToCart = useCartStore((s) => s.addToCart);

  const [q, setQ] = useState(searchParams.get('q') || '');
  const category = searchParams.get('category') || '';
  const series = searchParams.get('series') || '';
  const motorType = searchParams.get('motorType') || '';
  const voltage = searchParams.get('voltage') || '';
  const sort = searchParams.get('sort') || 'featured';
  const page = Number(searchParams.get('page') || 0);
  const [toast, setToast] = useState<string | null>(null);

  const { data: categories = [] } = useQuery({
    queryKey: ['categories'],
    queryFn: async () => (await api.get<ApiResponse<Category[]>>('/categories')).data.data,
  });

  const { data, isLoading, isError } = useQuery({
    queryKey: ['products', { q: searchParams.get('q') || '', category, series, motorType, voltage, sort, page }],
    queryFn: async () => {
      const res = await api.get<ApiResponse<PageResponse<ProductCardType>>>('/products', {
        params: {
          q: searchParams.get('q') || undefined,
          category: category || undefined,
          series: series || undefined,
          motorType: motorType || undefined,
          voltage: voltage || undefined,
          sort,
          page,
          size: 9,
        },
      });
      return res.data.data;
    },
  });

  const updateParam = (key: string, value: string) => {
    const next = new URLSearchParams(searchParams);
    if (value) next.set(key, value);
    else next.delete(key);
    next.set('page', '0');
    setSearchParams(next);
  };

  const clearFilters = () => {
    setQ('');
    setSearchParams({});
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    updateParam('q', q.trim());
  };

  const handleAdd = async (p: ProductCardType) => {
    if (!user) {
      navigate('/login');
      return;
    }
    try {
      await addToCart(p.id, 1);
      setToast(`Added ${p.name} to cart`);
      setTimeout(() => setToast(null), 2600);
    } catch (err) {
      setToast((err as Error).message);
      setTimeout(() => setToast(null), 3000);
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      {toast && (
        <div className="fixed top-20 right-5 z-50 rounded-lg bg-navy-900 px-4 py-2.5 text-sm font-medium text-white shadow-xl">
          {toast}
        </div>
      )}

      <div className="mb-8 border-b border-steel-200 pb-6">
        <p className="font-mono text-xs uppercase tracking-widest text-brand-600">Catalogue</p>
        <h1 className="mt-1 text-3xl font-bold text-navy-900">Industrial Products &amp; Assemblies</h1>
        <p className="mt-2 text-sm text-steel-600">
          Filter planetary gearboxes, BLDC/DC motors, geared motors, robot kits, batteries, and control electronics.
          Prices marked <span className="font-semibold text-amber-700">Demo Price</span> are indicative.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Sidebar Filters */}
        <aside className="lg:col-span-3 space-y-6">
          <div className="rounded-xl border border-steel-200 bg-white p-5 space-y-5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-sm font-bold text-navy-900">
                <SlidersHorizontal className="h-4 w-4 text-brand-600" />
                Filters
              </div>
              <button onClick={clearFilters} className="text-xs font-medium text-brand-600 hover:underline flex items-center gap-1">
                <X className="h-3 w-3" /> Reset
              </button>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wide text-steel-500 mb-2">Category</label>
              <div className="space-y-1">
                <button
                  onClick={() => updateParam('category', '')}
                  className={`block w-full rounded-md px-2.5 py-1.5 text-left text-sm ${!category ? 'bg-brand-50 font-semibold text-brand-700' : 'text-steel-600 hover:bg-steel-50'}`}
                >
                  All Categories
                </button>
                {categories.map((c) => (
                  <button
                    key={c.id}
                    onClick={() => updateParam('category', c.slug)}
                    className={`block w-full rounded-md px-2.5 py-1.5 text-left text-sm ${category === c.slug ? 'bg-brand-50 font-semibold text-brand-700' : 'text-steel-600 hover:bg-steel-50'}`}
                  >
                    {c.name}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wide text-steel-500 mb-2">Series</label>
              <div className="flex flex-wrap gap-1.5">
                {['S38', 'S44', 'S58'].map((s) => (
                  <button
                    key={s}
                    onClick={() => updateParam('series', series === s ? '' : s)}
                    className={`rounded-md border px-3 py-1 font-mono text-xs font-semibold ${
                      series === s
                        ? 'border-brand-600 bg-brand-600 text-white'
                        : 'border-steel-200 text-steel-700 hover:border-brand-400'
                    }`}
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wide text-steel-500 mb-2">Motor Type</label>
              <select
                value={motorType}
                onChange={(e) => updateParam('motorType', e.target.value)}
                className="w-full rounded-md border border-steel-200 px-3 py-2 text-sm"
              >
                <option value="">All Types</option>
                <option value="BLDC">BLDC (Brushless)</option>
                <option value="Brushed">Brushed DC</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wide text-steel-500 mb-2">Voltage</label>
              <select
                value={voltage}
                onChange={(e) => updateParam('voltage', e.target.value)}
                className="w-full rounded-md border border-steel-200 px-3 py-2 text-sm"
              >
                <option value="">All Voltages</option>
                <option value="12V">12V</option>
                <option value="24V">24V</option>
                <option value="48V">48V</option>
              </select>
            </div>
          </div>
        </aside>

        {/* Product Grid */}
        <div className="lg:col-span-9">
          <div className="mb-6 flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
            <form onSubmit={handleSearch} className="flex flex-1 max-w-md items-center gap-2">
              <div className="relative flex-1">
                <Search className="h-4 w-4 text-steel-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  value={q}
                  onChange={(e) => setQ(e.target.value)}
                  placeholder="Search by SKU, series, or name..."
                  className="w-full rounded-md border border-steel-200 bg-white pl-9 pr-3 py-2 text-sm focus:border-brand-500 focus:outline-none"
                />
              </div>
              <button type="submit" className="rounded-md bg-navy-900 px-4 py-2 text-sm font-semibold text-white hover:bg-brand-600">
                Search
              </button>
            </form>

            <select
              value={sort}
              onChange={(e) => updateParam('sort', e.target.value)}
              className="rounded-md border border-steel-200 bg-white px-3 py-2 text-sm"
            >
              <option value="featured">Sort: Featured</option>
              <option value="price_asc">Price: Low to High</option>
              <option value="price_desc">Price: High to Low</option>
              <option value="name_asc">Name: A to Z</option>
              <option value="newest">Newest</option>
            </select>
          </div>

          {isLoading ? (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {[...Array(6)].map((_, i) => (
                <div key={i} className="h-80 animate-pulse rounded-xl bg-steel-200/70" />
              ))}
            </div>
          ) : isError ? (
            <div className="rounded-xl border border-rose-200 bg-rose-50 p-8 text-center text-sm text-rose-700">
              Unable to load products. Make sure the backend server is running at <code>http://localhost:8080</code>.
            </div>
          ) : data && data.content.length > 0 ? (
            <>
              <p className="mb-4 text-xs text-steel-500">
                Showing {data.content.length} of {data.totalElements} products
              </p>
              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {data.content.map((p) => (
                  <ProductCard key={p.id} product={p} onAddToCart={handleAdd} />
                ))}
              </div>
              {data.totalPages > 1 && (
                <div className="mt-8 flex items-center justify-center gap-2">
                  {[...Array(data.totalPages)].map((_, idx) => (
                    <button
                      key={idx}
                      onClick={() => updateParam('page', String(idx))}
                      className={`h-9 w-9 rounded-md text-sm font-semibold ${
                        idx === data.page
                          ? 'bg-brand-600 text-white'
                          : 'border border-steel-200 bg-white text-steel-700 hover:border-brand-400'
                      }`}
                    >
                      {idx + 1}
                    </button>
                  ))}
                </div>
              )}
            </>
          ) : (
            <div className="rounded-xl border border-steel-200 bg-white p-12 text-center">
              <p className="text-base font-semibold text-navy-900">No products match your filters</p>
              <p className="mt-1 text-sm text-steel-500">Try clearing filters or submit a custom RFQ.</p>
              <button
                onClick={clearFilters}
                className="mt-4 rounded-md bg-brand-600 px-4 py-2 text-sm font-semibold text-white"
              >
                Reset Filters
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
