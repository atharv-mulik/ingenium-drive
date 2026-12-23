import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { ArrowRight, Wrench } from 'lucide-react';
import { api } from '../services/api';
import type { ApiResponse, Project } from '../types';

export default function SolutionsPage() {
  const { data: projects = [], isLoading } = useQuery({
    queryKey: ['projects'],
    queryFn: async () => (await api.get<ApiResponse<Project[]>>('/projects')).data.data,
  });

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="max-w-3xl mb-12">
        <p className="font-mono text-xs uppercase tracking-widest text-brand-600">Engineering</p>
        <h1 className="mt-1 text-3xl sm:text-4xl font-bold text-navy-900">Custom Drive Solutions</h1>
        <p className="mt-3 text-steel-600 leading-relaxed">
          From AGV and AMR differential drives to custom planetary gear ratios and adapter flanges, Ingenium Drives
          collaborates directly with your engineering team to build application-specific motion assemblies.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-5 md:grid-cols-3 mb-14">
        {[
          { title: 'AGV & AMR Drive Modules', desc: 'High-torque S44 and S58 geared BLDC drive configurations for mobile robots and intralogistics.' },
          { title: 'Custom Planetary Gearboxes', desc: 'Tailored gear reduction ratios, mounting bolt circles, and high-tensile steel or titanium shafts.' },
          { title: 'Motor-Gearbox Integration', desc: 'Matched brushed or brushless motor pairings with precision-machined adapter plates and couplings.' },
        ].map((c) => (
          <div key={c.title} className="rounded-xl border border-steel-200 bg-white p-6">
            <Wrench className="h-5 w-5 text-brand-600 mb-3" />
            <h2 className="text-lg font-bold text-navy-900">{c.title}</h2>
            <p className="mt-2 text-sm text-steel-600">{c.desc}</p>
          </div>
        ))}
      </div>

      <h2 className="text-2xl font-bold text-navy-900 mb-6">Project Templates (Demo Reference)</h2>
      {isLoading ? (
        <div className="text-sm text-steel-500">Loading solutions...</div>
      ) : (
        <div className="space-y-6">
          {projects.map((p) => (
            <div key={p.id} className="rounded-xl border border-steel-200 bg-white p-6 md:p-8">
              <div className="flex flex-wrap items-center gap-2 mb-3">
                <span className="font-mono text-xs font-semibold uppercase text-brand-600">{p.application}</span>
                {p.demoData && (
                  <span className="rounded bg-amber-100 px-2 py-0.5 text-[10px] font-semibold text-amber-800">
                    Demonstration Template
                  </span>
                )}
              </div>
              <h3 className="text-xl font-bold text-navy-900">{p.title}</h3>
              <p className="mt-2 text-sm text-steel-600">{p.overview}</p>
              <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-2 text-sm">
                <div className="rounded-lg bg-steel-50 p-4 border border-steel-200">
                  <p className="font-semibold text-navy-900 mb-1">Engineering Challenge</p>
                  <p className="text-steel-600">{p.challenge}</p>
                </div>
                <div className="rounded-lg bg-steel-50 p-4 border border-steel-200">
                  <p className="font-semibold text-navy-900 mb-1">Solution Approach</p>
                  <p className="text-steel-600">{p.solution}</p>
                </div>
              </div>
              <div className="mt-4 flex flex-wrap items-center justify-between gap-4 border-t border-steel-100 pt-4 text-xs">
                <span className="font-mono text-steel-500">{p.specifications}</span>
                <Link to="/rfq" className="inline-flex items-center gap-1 font-semibold text-brand-600 hover:underline">
                  Request similar custom drive <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
