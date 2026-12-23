import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { ArrowRight, Factory } from 'lucide-react';
import { api } from '../services/api';
import type { ApiResponse, Industry } from '../types';

export default function IndustriesPage() {
  const { data: industries = [], isLoading } = useQuery({
    queryKey: ['industries'],
    queryFn: async () => (await api.get<ApiResponse<Industry[]>>('/industries')).data.data,
  });

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="max-w-3xl mb-12">
        <p className="font-mono text-xs uppercase tracking-widest text-brand-600">Sectors</p>
        <h1 className="mt-1 text-3xl sm:text-4xl font-bold text-navy-900">Industries Served</h1>
        <p className="mt-3 text-steel-600">
          Precision planetary gearboxes, electric motors, and custom drives engineered for robotics, automation, and
          material-handling builders across India.
        </p>
      </div>

      {isLoading ? (
        <div className="text-sm text-steel-500">Loading industries...</div>
      ) : (
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {industries.map((ind) => (
            <div key={ind.id} className="industrial-card p-6 flex flex-col">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-brand-50 text-brand-600 mb-4">
                <Factory className="h-5 w-5" />
              </div>
              <h2 className="text-lg font-bold text-navy-900">{ind.name}</h2>
              <p className="mt-2 text-sm text-steel-600 leading-relaxed">{ind.description || ind.summary}</p>
              {ind.applications && (
                <div className="mt-4 rounded-md bg-steel-50 px-3 py-2 text-xs text-steel-600 border border-steel-200">
                  <span className="font-semibold text-navy-900">Typical applications:</span> {ind.applications}
                </div>
              )}
              <Link to="/rfq" className="mt-auto pt-4 inline-flex items-center gap-1 text-sm font-semibold text-brand-600">
                Discuss an application <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
