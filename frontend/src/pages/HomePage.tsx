import { Link, useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  Cpu,
  Cog,
  Factory,
  Gauge,
  Layers,
  ShieldCheck,
  SlidersHorizontal,
  Wrench,
  ChevronDown,
} from 'lucide-react';
import { useState } from 'react';
import { api } from '../services/api';
import type { ApiResponse, Category, Faq, Industry, ProductCard as ProductCardType, Project } from '../types';
import ProductCard from '../components/ProductCard';
import { useAuthStore } from '../store/useAuthStore';
import { useCartStore } from '../store/useCartStore';

export default function HomePage() {
  const navigate = useNavigate();
  const user = useAuthStore((s) => s.user);
  const addToCart = useCartStore((s) => s.addToCart);
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [toast, setToast] = useState<string | null>(null);

  const { data: categories = [] } = useQuery({
    queryKey: ['categories'],
    queryFn: async () => (await api.get<ApiResponse<Category[]>>('/categories')).data.data,
  });

  const { data: featured = [] } = useQuery({
    queryKey: ['products-featured'],
    queryFn: async () => (await api.get<ApiResponse<ProductCardType[]>>('/products/featured')).data.data,
  });

  const { data: industries = [] } = useQuery({
    queryKey: ['industries'],
    queryFn: async () => (await api.get<ApiResponse<Industry[]>>('/industries')).data.data,
  });

  const { data: projects = [] } = useQuery({
    queryKey: ['projects'],
    queryFn: async () => (await api.get<ApiResponse<Project[]>>('/projects')).data.data,
  });

  const { data: faqs = [] } = useQuery({
    queryKey: ['faqs'],
    queryFn: async () => (await api.get<ApiResponse<Faq[]>>('/faqs')).data.data,
  });

  const handleAdd = async (p: ProductCardType) => {
    if (!user) {
      navigate('/login');
      return;
    }
    try {
      await addToCart(p.id, 1);
      setToast(`Added ${p.name} to cart`);
      setTimeout(() => setToast(null), 2600);
    } catch (e) {
      setToast((e as Error).message);
      setTimeout(() => setToast(null), 3000);
    }
  };

  return (
    <div>
      {toast && (
        <div className="fixed top-20 right-5 z-50 rounded-lg bg-navy-900 border border-brand-500/40 px-4 py-2.5 text-sm font-medium text-white shadow-xl">
          {toast}
        </div>
      )}

      {/* Hero Section */}
      <section className="relative overflow-hidden bg-navy-950 text-white bg-grid-pattern">
        <div className="absolute inset-0 bg-gradient-to-br from-brand-600/15 via-transparent to-navy-950 pointer-events-none" />
        <div className="relative mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8 lg:py-28">
          <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45 }}
              className="lg:col-span-7 space-y-6"
            >
              <div className="inline-flex items-center gap-2 rounded-full border border-brand-400/30 bg-brand-500/10 px-3 py-1 font-mono text-xs text-brand-300">
                <Cog className="h-3.5 w-3.5" />
                MIDC Bhosari, Pune · Industrial Motion Engineering
              </div>
              <h1 className="text-4xl font-extrabold tracking-tight sm:text-5xl lg:text-6xl leading-[1.08]">
                Precision Drive Systems for{' '}
                <span className="text-brand-400">Robotics &amp; Automation</span>
              </h1>
              <p className="max-w-2xl text-base text-steel-300 sm:text-lg leading-relaxed">
                Ingenium Drives designs, manufactures, and supplies high-torque S38, S44, and S58 planetary gearboxes,
                brushed &amp; BLDC motors, mobile robot kits, and custom motion assemblies for AGVs, AMRs, and industrial
                machinery.
              </p>
              <div className="flex flex-wrap items-center gap-3 pt-2">
                <Link
                  to="/products"
                  className="inline-flex items-center gap-2 rounded-md bg-brand-600 px-6 py-3 text-sm font-semibold text-white hover:bg-brand-500 transition-colors"
                >
                  Explore Products <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  to="/rfq"
                  className="inline-flex items-center gap-2 rounded-md border border-steel-600 bg-white/5 px-6 py-3 text-sm font-semibold text-white hover:border-brand-400 hover:bg-white/10 transition-colors"
                >
                  Request a Quote
                </Link>
                <Link
                  to="/configurator"
                  className="inline-flex items-center gap-2 px-3 py-3 text-sm font-medium text-brand-300 hover:text-brand-200"
                >
                  <SlidersHorizontal className="h-4 w-4" /> Smart Drive Configurator
                </Link>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.5, delay: 0.1 }}
              className="lg:col-span-5"
            >
              <div className="rounded-2xl border border-navy-700 bg-navy-900/90 p-6 shadow-2xl">
                <div className="flex items-center justify-between border-b border-navy-700 pb-3 mb-4">
                  <span className="font-mono text-xs uppercase tracking-wider text-brand-300">Core Drive Series</span>
                  <span className="font-mono text-[11px] text-steel-400">Verified Lines</span>
                </div>
                <div className="grid grid-cols-1 gap-3">
                  {[
                    { code: 'S38', title: 'Compact Planetary Series', desc: 'High-strength alloy steel or Ti shaft options for compact robots' },
                    { code: 'S44', title: 'Versatile Mid-Range Series', desc: 'Compatible with Johnson, RS775, RS550 brushed & BLDC motors' },
                    { code: 'S58', title: 'Heavy-Duty Industrial Series', desc: 'High-torque outrunner BLDC pairings for AGVs & AMRs' },
                  ].map((s) => (
                    <Link
                      key={s.code}
                      to={`/products?series=${s.code}`}
                      className="flex items-center gap-4 rounded-lg border border-navy-700 bg-navy-950/60 p-3.5 hover:border-brand-500/60 transition-colors"
                    >
                      <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-md bg-brand-500/15 border border-brand-400/30 font-mono text-sm font-bold text-brand-300">
                        {s.code}
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-semibold text-white">{s.title}</p>
                        <p className="text-xs text-steel-400 truncate">{s.desc}</p>
                      </div>
                      <ArrowRight className="h-4 w-4 text-steel-500" />
                    </Link>
                  ))}
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Featured Categories */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
          <div>
            <p className="font-mono text-xs uppercase tracking-widest text-brand-600">Product Catalogue</p>
            <h2 className="mt-1 text-3xl font-bold text-navy-900">Engineering Categories</h2>
          </div>
          <Link to="/products" className="inline-flex items-center gap-1 text-sm font-semibold text-brand-600 hover:text-brand-700">
            View full catalogue <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {categories.map((cat) => (
            <Link
              key={cat.id}
              to={`/products?category=${cat.slug}`}
              className="industrial-card overflow-hidden group flex flex-col"
            >
              <div className="aspect-[16/10] bg-navy-900 overflow-hidden">
                <img
                  src={cat.imageUrl || '/images/cat-gearbox.svg'}
                  alt={cat.name}
                  loading="lazy"
                  className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-300"
                />
              </div>
              <div className="p-4">
                <h3 className="text-sm font-bold text-navy-900 group-hover:text-brand-600">{cat.name}</h3>
                <p className="mt-1 text-xs text-steel-500 line-clamp-2">{cat.description}</p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Featured Products */}
      <section className="border-y border-steel-200 bg-white">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <p className="font-mono text-xs uppercase tracking-widest text-brand-600">Featured Assemblies</p>
              <h2 className="mt-1 text-3xl font-bold text-navy-900">Popular Drives &amp; Gearboxes</h2>
            </div>
            <Link to="/products" className="text-sm font-semibold text-brand-600 hover:text-brand-700">
              Browse all products →
            </Link>
          </div>
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {featured.slice(0, 6).map((p) => (
              <ProductCard key={p.id} product={p} onAddToCart={handleAdd} />
            ))}
          </div>
        </div>
      </section>

      {/* Engineering Capabilities / Why Choose Us */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="max-w-2xl mb-10">
          <p className="font-mono text-xs uppercase tracking-widest text-brand-600">Why Choose Ingenium Drives</p>
          <h2 className="mt-1 text-3xl font-bold text-navy-900">Built for Practical Industrial Integration</h2>
        </div>
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
          {[
            { icon: Gauge, title: 'High-Torque Alloy Gearing', text: 'Planetary gearboxes engineered with steel alloy gears and high-tensile output shaft options.' },
            { icon: Wrench, title: 'Custom Ratios & Mounts', text: 'Tailor gear reduction, shaft profiles, and adapter flanges to your exact machine envelope.' },
            { icon: ShieldCheck, title: 'B2B RFQ & Engineering Review', text: 'Every custom sizing request is reviewed by our Bhosari, Pune engineering team before quoting.' },
            { icon: Layers, title: 'Modular Drive Ecosystem', text: 'Matched motors, gearboxes, flanges, robot kits, batteries, and ESC electronics under one roof.' },
          ].map((item) => (
            <div key={item.title} className="rounded-xl border border-steel-200 bg-white p-6">
              <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-lg bg-brand-50 text-brand-600">
                <item.icon className="h-5 w-5" />
              </div>
              <h3 className="text-base font-bold text-navy-900">{item.title}</h3>
              <p className="mt-2 text-sm text-steel-600 leading-relaxed">{item.text}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Industries & Solutions Preview */}
      <section className="bg-navy-900 text-white py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <p className="font-mono text-xs uppercase tracking-widest text-brand-400">Applications</p>
              <h2 className="mt-1 text-3xl font-bold">Industries Served</h2>
            </div>
            <Link to="/industries" className="text-sm font-semibold text-brand-300 hover:text-brand-200">
              Explore all industries →
            </Link>
          </div>
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {industries.map((ind) => (
              <div key={ind.id} className="rounded-xl border border-navy-700 bg-navy-950/60 p-6">
                <div className="flex items-center gap-2 text-brand-400 mb-2">
                  {ind.slug.includes('robot') ? <Cpu className="h-4 w-4" /> : <Factory className="h-4 w-4" />}
                  <h3 className="text-base font-bold text-white">{ind.name}</h3>
                </div>
                <p className="text-sm text-steel-300">{ind.summary}</p>
                {ind.applications && (
                  <p className="mt-3 text-xs font-mono text-steel-500">{ind.applications}</p>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Demonstration Engineering Projects */}
      {projects.length > 0 && (
        <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <p className="font-mono text-xs uppercase tracking-widest text-brand-600">Custom Drive Solutions</p>
              <h2 className="mt-1 text-3xl font-bold text-navy-900">Engineering Project Templates</h2>
            </div>
            <Link to="/solutions" className="text-sm font-semibold text-brand-600 hover:text-brand-700">
              View solutions →
            </Link>
          </div>
          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            {projects.map((proj) => (
              <div key={proj.id} className="industrial-card p-6 flex flex-col">
                <div className="flex items-center justify-between gap-2 mb-3">
                  <span className="font-mono text-[11px] font-semibold uppercase text-brand-600">{proj.application}</span>
                  {proj.demoData && (
                    <span className="rounded bg-amber-100 px-2 py-0.5 text-[10px] font-semibold text-amber-800">
                      Demo Template
                    </span>
                  )}
                </div>
                <h3 className="text-base font-bold text-navy-900">{proj.title}</h3>
                <p className="mt-2 text-sm text-steel-600 flex-1">{proj.overview}</p>
                <Link
                  to="/rfq"
                  className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-brand-600 hover:text-brand-700"
                >
                  Discuss similar build <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* FAQ Section */}
      <section className="border-t border-steel-200 bg-white py-16">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-10">
            <p className="font-mono text-xs uppercase tracking-widest text-brand-600">FAQ</p>
            <h2 className="mt-1 text-3xl font-bold text-navy-900">Frequently Asked Questions</h2>
          </div>
          <div className="space-y-3">
            {faqs.map((faq, idx) => (
              <div key={faq.id} className="rounded-lg border border-steel-200 bg-steel-50/50">
                <button
                  onClick={() => setOpenFaq(openFaq === idx ? null : idx)}
                  className="flex w-full items-center justify-between px-5 py-4 text-left text-sm font-semibold text-navy-900"
                >
                  <span>{faq.question}</span>
                  <ChevronDown
                    className={`h-4 w-4 text-steel-500 transition-transform ${openFaq === idx ? 'rotate-180' : ''}`}
                  />
                </button>
                {openFaq === idx && (
                  <div className="border-t border-steel-200 px-5 py-4 text-sm text-steel-600 leading-relaxed">
                    {faq.answer}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Contact CTA */}
      <section className="bg-brand-600 text-white py-14">
        <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-6 px-4 sm:px-6 lg:flex-row lg:items-center lg:px-8">
          <div>
            <h2 className="text-2xl font-bold sm:text-3xl">Need a custom motor &amp; gearbox assembly?</h2>
            <p className="mt-2 text-brand-100">
              Share your torque, speed, voltage, and mounting requirements with our Pune engineering team.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link
              to="/configurator"
              className="rounded-md bg-white px-5 py-3 text-sm font-semibold text-brand-700 hover:bg-brand-50"
            >
              Launch Configurator
            </Link>
            <Link
              to="/rfq"
              className="rounded-md border border-white/40 bg-brand-700 px-5 py-3 text-sm font-semibold text-white hover:bg-navy-900"
            >
              Submit RFQ
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
