import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ShoppingCart, Trash2 } from 'lucide-react';
import { useCartStore } from '../store/useCartStore';
import { useAuthStore } from '../store/useAuthStore';
import { formatINR } from '../utils/format';

export default function CartPage() {
  const user = useAuthStore((s) => s.user);
  const { cart, fetchCart, updateQty, removeItem } = useCartStore();

  useEffect(() => {
    fetchCart();
  }, [fetchCart]);

  if (!user) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-20 text-center space-y-4">
        <ShoppingCart className="h-10 w-10 text-steel-400 mx-auto" />
        <h1 className="text-2xl font-bold text-navy-900">Sign in to view your cart</h1>
        <p className="text-sm text-steel-600">Your shopping cart is securely persisted to your Ingenium Drives account.</p>
        <Link to="/login" className="inline-block rounded-md bg-brand-600 px-6 py-2.5 text-sm font-semibold text-white">
          Sign In
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
      <h1 className="text-3xl font-bold text-navy-900 mb-8">Shopping Cart</h1>

      {cart.items.length === 0 ? (
        <div className="rounded-xl border border-steel-200 bg-white p-12 text-center space-y-3">
          <p className="text-base font-semibold text-navy-900">Your cart is empty</p>
          <Link to="/products" className="inline-block rounded-md bg-brand-600 px-5 py-2.5 text-sm font-semibold text-white">
            Explore Products
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          <div className="lg:col-span-8 space-y-4">
            {cart.items.map((item) => (
              <div key={item.id} className="flex flex-col sm:flex-row items-start sm:items-center gap-4 rounded-xl border border-steel-200 bg-white p-4">
                <img src={item.imageUrl || '/images/cat-gearbox.svg'} alt={item.productName} className="h-20 w-24 rounded-md object-cover bg-navy-900 shrink-0" />
                <div className="flex-1 min-w-0">
                  <Link to={`/products/${item.productSlug}`} className="font-bold text-navy-900 hover:text-brand-600">
                    {item.productName}
                  </Link>
                  <p className="font-mono text-xs text-steel-500">{item.sku}{item.variantName ? ` · ${item.variantName}` : ''}</p>
                  <p className="text-sm font-semibold text-navy-900 mt-1">{formatINR(item.unitPrice)}</p>
                </div>
                <div className="flex items-center gap-3">
                  <div className="flex items-center rounded border border-steel-300">
                    <button onClick={() => item.quantity > 1 && updateQty(item.id, item.quantity - 1)} className="px-2.5 py-1 text-sm">−</button>
                    <span className="w-8 text-center text-sm font-mono">{item.quantity}</span>
                    <button onClick={() => updateQty(item.id, item.quantity + 1)} className="px-2.5 py-1 text-sm">+</button>
                  </div>
                  <span className="w-24 text-right font-bold text-navy-900 text-sm">{formatINR(item.lineTotal)}</span>
                  <button onClick={() => removeItem(item.id)} className="p-2 text-rose-500 hover:bg-rose-50 rounded" aria-label="Remove item">
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
          <div className="lg:col-span-4">
            <div className="rounded-xl border border-steel-200 bg-white p-6 space-y-4">
              <h2 className="text-lg font-bold text-navy-900">Order Summary</h2>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between"><span className="text-steel-600">Subtotal</span><span className="font-mono">{formatINR(cart.subtotal)}</span></div>
                <div className="flex justify-between"><span className="text-steel-600">Estimated GST (18%)</span><span className="font-mono">{formatINR(cart.estimatedGst)}</span></div>
                <div className="flex justify-between border-t border-steel-200 pt-2 text-base font-bold text-navy-900">
                  <span>Estimated Total</span><span className="font-mono">{formatINR(cart.estimatedTotal)}</span>
                </div>
              </div>
              <Link to="/checkout" className="block w-full text-center rounded-md bg-brand-600 py-3 text-sm font-semibold text-white hover:bg-brand-500">
                Proceed to Checkout
              </Link>
              <Link to="/rfq" className="block w-full text-center rounded-md border border-steel-300 py-2.5 text-sm font-semibold text-steel-700 hover:bg-steel-50">
                Request B2B Quotation Instead
              </Link>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
