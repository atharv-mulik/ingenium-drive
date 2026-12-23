import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { FileText, Search, ArrowRight } from 'lucide-react';
import { api } from '../services/api';
import type { ApiResponse, TechnicalResource } from '../types';

export default function ResourcesPage() {
  const [category, setCategory] = useState('');
  const [q, setQ] = useState('');

  const { data: resources = [], isLoading } = useQuery({
    queryKey: ['resources', category, q],
    queryFn: async () =>
      (await api.get<ApiResponse<TechnicalResource[]>>('/resources', { params: { category: category || undefined, q: q || undefined } })).data.data,
  });

  const categories = ['', 'Datasheets', 'CAD/STEP Files', 'Installation Guides', 'Technical Articles'];

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="max-w-3xl mb-8">
        <p className="font-mono text-xs uppercase tracking-widest text-brand-600">Documentation</p>
        <h1 className="mt-1 text-3xl sm:text-4xl font-bold text-navy-900">Technical Resource Centre</h1>
        <p className="mt-2 text-sm text-steel-600">
          Browse datasheet placeholders, CAD/STEP file request entries, installation guides, and selection articles.
        </p>
      </div>

      <div className="mb-8 flex flex-col gap-3 sm:flex-row sm:items-center justify-between">
        <div className="flex flex-wrap gap-2">
          {categories.map((c) => (
            <button
              key={c || 'all'}
              onClick={() => setCategory(c)}
              className={`rounded-md px-3 py-1.5 text-xs font-semibold ${
                category === c ? 'bg-brand-600 text-white' : 'bg-white border border-steel-200 text-steel-700 hover:border-brand-400'
              }`}
            >
              {c || 'All Resources'}
            </button>
          ))}
        </div>
        <div className="relative w-full sm:w-64">
          <Search className="h-4 w-4 text-steel-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search resources..."
            className="w-full rounded-md border border-steel-200 bg-white pl-9 pr-3 py-2 text-sm"
          />
        </div>
      </div>

      {isLoading ? (
        <div className="text-sm text-steel-500">Loading resources...</div>
      ) : (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          {resources.map((r) => (
            <div key={r.id} className="industrial-card p-6 flex items-start gap-4">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-navy-900 text-brand-400">
                <FileText className="h-5 w-5" />
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2 mb-1">
                  <span className="font-mono text-[11px] font-semibold text-brand-600 uppercase">{r.category}</span>
                  {r.fileType && <span className="rounded bg-steel-100 px-1.5 py-0.5 font-mono text-[10px]">{r.fileType}</span>}
                  {r.demoData && <span className="rounded bg-amber-100 px-1.5 py-0.5 text-[10px] font-semibold text-amber-800">Placeholder</span>}
                </div>
                <h3 className="text-base font-bold text-navy-900">{r.title}</h3>
                <p className="mt-1 text-sm text-steel-600">{r.description}</p>
                <div className="mt-3 flex items-center justify-between text-xs">
                  <span className="text-steel-400">{r.relatedProductSku ? `SKU: ${r.relatedProductSku}` : r.fileSizeLabel}</span>
                  <Link
                    to={r.fileUrl?.startsWith('/') && !r.fileUrl.endsWith('.txt') ? r.fileUrl : '/rfq'}
                    className="inline-flex items-center gap-1 font-semibold text-brand-600 hover:underline"
                  >
                    Request / Open <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
