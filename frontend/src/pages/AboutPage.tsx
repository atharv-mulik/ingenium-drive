import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { Cog, MapPin, ShieldCheck, Wrench } from 'lucide-react';
import { api } from '../services/api';
import type { ApiResponse } from '../types';
import { COMPANY_INFO } from '../utils/format';

interface SiteContentItem {
  contentKey: string;
  title: string;
  body: string;
}

export default function AboutPage() {
  const { data: content = {} } = useQuery({
    queryKey: ['site-content'],
    queryFn: async () => (await api.get<ApiResponse<Record<string, SiteContentItem>>>('/site-content')).data.data,
  });

  const intro = content.about_intro;
  const vision = content.about_vision;
  const mission = content.about_mission;

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 space-y-14">
      <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 items-center">
        <div className="lg:col-span-7 space-y-4">
          <p className="font-mono text-xs uppercase tracking-widest text-brand-600">About Ingenium Drives</p>
          <h1 className="text-3xl sm:text-4xl font-bold text-navy-900">
            {intro?.title || 'Precision Motion Engineering from Pune, India'}
          </h1>
          <p className="text-base text-steel-600 leading-relaxed">
            {intro?.body ||
              'Ingenium Drives is a technology-driven motion control, power transmission, and industrial automation company based in MIDC Bhosari, Pune. We design, manufacture, and supply planetary gearboxes (S38, S44, S58), brushed & BLDC motors, mobile robot kits, and custom drive assemblies.'}
          </p>
          <div className="flex items-start gap-2.5 pt-2 text-sm text-steel-600">
            <MapPin className="h-4 w-4 text-brand-600 shrink-0 mt-1" />
            <span>{COMPANY_INFO.address}</span>
          </div>
        </div>
        <div className="lg:col-span-5">
          <div className="rounded-2xl bg-navy-900 p-8 text-white border border-navy-700">
            <Cog className="h-10 w-10 text-brand-400 mb-4" />
            <p className="font-mono text-xs uppercase tracking-widest text-brand-300">Core Capabilities</p>
            <ul className="mt-4 space-y-3 text-sm text-steel-300">
              <li>• Planetary gearbox design &amp; assembly (S38, S44, S58)</li>
              <li>• Brushed DC &amp; BLDC motor integration</li>
              <li>• Custom shaft materials &amp; gear ratios</li>
              <li>• Mobile robotics kits, flanges &amp; accessories</li>
              <li>• B2B engineering support &amp; custom quoting</li>
            </ul>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        <div className="rounded-xl border border-steel-200 bg-white p-8">
          <ShieldCheck className="h-6 w-6 text-brand-600 mb-3" />
          <h2 className="text-xl font-bold text-navy-900">{vision?.title || 'Our Vision'}</h2>
          <p className="mt-2 text-sm text-steel-600 leading-relaxed">{vision?.body}</p>
        </div>
        <div className="rounded-xl border border-steel-200 bg-white p-8">
          <Wrench className="h-6 w-6 text-brand-600 mb-3" />
          <h2 className="text-xl font-bold text-navy-900">{mission?.title || 'Our Mission'}</h2>
          <p className="mt-2 text-sm text-steel-600 leading-relaxed">{mission?.body}</p>
        </div>
      </div>

      <div className="rounded-xl bg-navy-900 p-8 text-white flex flex-col sm:flex-row sm:items-center justify-between gap-6">
        <div>
          <h2 className="text-2xl font-bold">Work with our Pune engineering team</h2>
          <p className="mt-1 text-sm text-steel-300">Reach out for technical consultations, custom drives, or bulk B2B supply.</p>
        </div>
        <div className="flex gap-3">
          <Link to="/rfq" className="rounded-md bg-brand-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-brand-500">
            Request Quote
          </Link>
          <Link to="/contact" className="rounded-md border border-steel-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-white/10">
            Contact Us
          </Link>
        </div>
      </div>
    </div>
  );
}
