import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { ArrowLeft, Bookmark, FileText, ShoppingCart, CheckCircle2 } from 'lucide-react';
import { api } from '../services/api';
import type { ApiResponse, ProductDetail } from '../types';
import { formatINR, prettyStatus, statusBadgeClass } from '../utils/format';
import { useAuthStore } from '../store/useAuthStore';
import { useCartStore } from '../store/useCartStore';
import ProductCard from '../components/ProductCard';

export default function ProductDetailPage() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const user = useAuthStore((s) => s.user);
  const addToCart = useCartStore((s) => s.addToCart);
  const [selectedVariantId, setSelectedVariantId] = useState<number | undefined>();
  const [qty, setQty] = useState(1);
  const [feedback, setFeedback] = useState<string | null>(null);

  const { data: product, isLoading, isError } = useQuery({
    queryKey: ['product', slug],
    queryFn: async () => (await api.get<ApiResponse<ProductDetail>>(`/products/${slug}`)).data.data,
    enabled: !!slug,
  });

  if (isLoading) {
    return <div className="mx-auto max-w-7xl px-4 py-16 text-center text-steel-500">Loading product...</div>;
  }
  if (isError || !product) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-16 text-center">
        <p className="text-lg font-bold text-navy-900">Product not found</p>
        <Link to="/products" className="mt-4 inline-block text-sm font-semibold text-brand-600">
          ← Back to Catalogue
        </Link>
      </div>
    );
  }

  const selectedVariant = product.variants.find((v) => v.id === selectedVariantId);
  const displayPrice = product.basePrice + (selectedVariant?.priceDelta || 0);
  const displaySku = selectedVariant?.sku || product.sku;

  const handleAddToCart = async () => {
    if (!user) {
      navigate('/login');
      return;
    }
    try {
      await addToCart(product.id, qty, selectedVariantId);
      setFeedback('Added to your shopping cart.');
      setTimeout(() => setFeedback(null), 3000);
    } catch (e) {
      setFeedback((e as Error).message);
    }
  };

  const handleSave = async () => {
    if (!user) {
      navigate('/login');
      return;
    }
    await api.post(`/saved-products/${product.id}`);
    setFeedback('Saved to your customer portal.');
    setTimeout(() => setFeedback(null), 3000);
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <Link to="/products" className="inline-flex items-center gap-1.5 text-sm font-medium text-steel-600 hover:text-brand-600 mb-6">
        <ArrowLeft className="h-4 w-4" /> Back to Catalogue
      </Link>

      <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
        <div className="lg:col-span-6">
          <div className="overflow-hidden rounded-xl border border-steel-200 bg-navy-900">
            <img
              src={product.images?.[0]?.imageUrl || product.primaryImageUrl || '/images/cat-gearbox.svg'}
              alt={product.name}
              className="aspect-[4/3] w-full object-cover"
            />
          </div>
        </div>

        <div className="lg:col-span-6 space-y-5">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-mono text-xs text-brand-600 font-semibold uppercase">{product.categoryName}</span>
            <span className="font-mono text-xs text-steel-400">· SKU: {displaySku}</span>
            <span className={`rounded border px-2 py-0.5 text-[11px] font-semibold ${statusBadgeClass(product.availabilityStatus)}`}>
              {prettyStatus(product.availabilityStatus)}
            </span>
            {product.demoData && (
              <span className="rounded bg-amber-100 border border-amber-200 px-2 py-0.5 text-[11px] font-semibold text-amber-800">
                Demo / Indicative Data
              </span>
            )}
          </div>

          <h1 className="text-3xl font-bold text-navy-900">{product.name}</h1>
          <p className="text-sm text-steel-600 leading-relaxed">{product.description || product.shortDescription}</p>

          <div className="rounded-lg border border-steel-200 bg-white p-4">
            <p className="text-3xl font-extrabold text-navy-900">{formatINR(displayPrice)}</p>
            <p className="text-xs text-steel-500 mt-1">
              Exclusive of 18% GST · Estimated lead time: {product.leadTimeDays} days · Confirm formal B2B pricing via RFQ
            </p>
          </div>

          {product.variants.length > 0 && (
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-steel-500 mb-2">Select Configuration / Variant</p>
              <div className="flex flex-wrap gap-2">
                {product.variants.map((v) => (
                  <button
                    key={v.id}
                    onClick={() => setSelectedVariantId(v.id)}
                    className={`rounded-md border px-3 py-2 text-xs font-semibold transition-colors ${
                      selectedVariantId === v.id
                        ? 'border-brand-600 bg-brand-50 text-brand-700'
                        : 'border-steel-200 bg-white text-steel-700 hover:border-brand-400'
                    }`}
                  >
                    {v.variantName}
                    {v.priceDelta !== 0 && ` (${v.priceDelta > 0 ? '+' : ''}${formatINR(v.priceDelta)})`}
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <div className="flex items-center rounded-md border border-steel-300 bg-white">
              <button onClick={() => setQty(Math.max(1, qty - 1))} className="px-3 py-2.5 text-sm font-bold">−</button>
              <span className="w-10 text-center text-sm font-mono">{qty}</span>
              <button onClick={() => setQty(qty + 1)} className="px-3 py-2.5 text-sm font-bold">+</button>
            </div>
            <button
              onClick={handleAddToCart}
              className="inline-flex flex-1 items-center justify-center gap-2 rounded-md bg-brand-600 px-5 py-3 text-sm font-semibold text-white hover:bg-brand-500"
            >
              <ShoppingCart className="h-4 w-4" /> Add to Cart
            </button>
            <Link
              to={`/rfq?product=${encodeURIComponent(product.name)}&sku=${encodeURIComponent(displaySku)}`}
              className="inline-flex items-center justify-center gap-2 rounded-md bg-navy-900 px-5 py-3 text-sm font-semibold text-white hover:bg-navy-800"
            >
              <FileText className="h-4 w-4" /> Request Quote
            </Link>
            <button
              onClick={handleSave}
              className="flex h-11 w-11 items-center justify-center rounded-md border border-steel-300 bg-white text-steel-600 hover:text-brand-600"
              title="Save product"
            >
              <Bookmark className="h-4 w-4" />
            </button>
          </div>

          {feedback && (
            <div className="flex items-center gap-2 rounded-md bg-emerald-50 border border-emerald-200 px-3 py-2 text-sm text-emerald-700">
              <CheckCircle2 className="h-4 w-4" /> {feedback}
            </div>
          )}
        </div>
      </div>

      {/* Technical Specification Table */}
      <section className="mt-14 rounded-xl border border-steel-200 bg-white p-6">
        <h2 className="text-xl font-bold text-navy-900 mb-4">Technical Specifications</h2>
        <div className="grid grid-cols-1 gap-x-8 gap-y-2 sm:grid-cols-2 text-sm">
          {[
            ['Series', product.series],
            ['Motor Type', product.motorType],
            ['Voltage', product.voltageV],
            ['Gear Ratio', product.gearRatio],
            ['Torque Rating', product.torqueRating],
            ['Speed Range', product.rpmRange],
            ['Power Rating', product.powerRating],
            ['Shaft Configuration', product.shaftConfig],
            ...product.specifications.map((s) => [s.specKey, `${s.specValue}${s.unit ? ' ' + s.unit : ''}`]),
          ]
            .filter((row) => row[1])
            .map(([k, v], i) => (
              <div key={i} className="flex justify-between gap-4 border-b border-steel-100 py-2.5">
                <span className="text-steel-500 font-medium">{k}</span>
                <span className="font-mono text-navy-900 text-right">{v}</span>
              </div>
            ))}
        </div>
        <div className="mt-6 flex flex-wrap gap-3 text-xs">
          <Link to="/resources" className="rounded-md border border-steel-200 px-3 py-2 font-semibold text-steel-700 hover:border-brand-500">
            View Datasheets &amp; Resources
          </Link>
          <Link to="/rfq" className="rounded-md border border-brand-200 bg-brand-50 px-3 py-2 font-semibold text-brand-700 hover:bg-brand-100">
            Request Official 3D CAD / STEP File
          </Link>
        </div>
      </section>

      {product.relatedProducts.length > 0 && (
        <section className="mt-14">
          <h2 className="text-xl font-bold text-navy-900 mb-6">Related Products</h2>
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {product.relatedProducts.map((rp) => (
              <ProductCard key={rp.id} product={rp} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
