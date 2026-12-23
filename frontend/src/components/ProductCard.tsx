import { Link } from 'react-router-dom';
import { ArrowRight, ShoppingCart } from 'lucide-react';
import type { ProductCard as ProductCardType } from '../types';
import { formatINR, prettyStatus, statusBadgeClass } from '../utils/format';

interface Props {
  product: ProductCardType;
  onAddToCart?: (product: ProductCardType) => void;
}

export default function ProductCard({ product, onAddToCart }: Props) {
  return (
    <div className="industrial-card flex flex-col overflow-hidden group">
      <Link to={`/products/${product.slug}`} className="relative block aspect-[16/11] bg-navy-900 overflow-hidden">
        <img
          src={product.primaryImageUrl || '/images/cat-gearbox.svg'}
          alt={product.name}
          loading="lazy"
          className="h-full w-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
        />
        <div className="absolute left-3 top-3 flex flex-wrap gap-1.5">
          {product.series && (
            <span className="rounded bg-slate-950 border border-sky-400/70 px-2 py-0.5 font-mono text-[10px] font-bold text-sky-200 shadow-sm">
              {product.series}
            </span>
          )}
          {product.demoData && (
            <span className="rounded bg-amber-500/90 px-2 py-0.5 text-[10px] font-semibold text-navy-950">
              Demo Price
            </span>
          )}
        </div>
      </Link>

      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-center justify-between gap-2 text-[11px] font-mono text-steel-500 mb-1.5">
          <span>{product.sku}</span>
          <span className={`inline-flex rounded border px-1.5 py-0.5 text-[10px] font-sans font-semibold ${statusBadgeClass(product.availabilityStatus)}`}>
            {prettyStatus(product.availabilityStatus)}
          </span>
        </div>

        <Link to={`/products/${product.slug}`} className="text-base font-semibold text-steel-900 hover:text-brand-600 line-clamp-2">
          {product.name}
        </Link>

        <p className="mt-1.5 text-xs text-steel-500 line-clamp-2">{product.shortDescription}</p>

        <div className="mt-3 flex flex-wrap gap-1.5 text-[11px] text-steel-600">
          {product.gearRatio && (
            <span className="rounded bg-steel-100 px-2 py-0.5 font-mono">Ratio {product.gearRatio}</span>
          )}
          {product.voltageV && (
            <span className="rounded bg-steel-100 px-2 py-0.5 font-mono">{product.voltageV}</span>
          )}
          {product.torqueRating && (
            <span className="rounded bg-steel-100 px-2 py-0.5 truncate max-w-[180px]">{product.torqueRating}</span>
          )}
        </div>

        <div className="mt-auto pt-4 flex items-center justify-between border-t border-steel-100">
          <div>
            <span className="text-lg font-bold text-navy-900">{formatINR(product.basePrice)}</span>
            <span className="block text-[10px] text-steel-400">Excl. GST</span>
          </div>

          <div className="flex items-center gap-2">
            {onAddToCart && (
              <button
                onClick={() => onAddToCart(product)}
                className="flex h-9 w-9 items-center justify-center rounded-md border border-steel-200 text-steel-700 hover:border-brand-500 hover:bg-brand-50 hover:text-brand-600 transition-colors"
                title="Add to Cart"
                aria-label={`Add ${product.name} to cart`}
              >
                <ShoppingCart className="h-4 w-4" />
              </button>
            )}
            <Link
              to={`/products/${product.slug}`}
              className="inline-flex items-center gap-1 rounded-md bg-navy-900 px-3 py-2 text-xs font-semibold text-white hover:bg-brand-600 transition-colors"
            >
              View <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
