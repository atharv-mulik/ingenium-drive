import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { Cog, Menu, ShoppingCart, User, X, ShieldCheck, LogOut } from 'lucide-react';
import { useAuthStore } from '../store/useAuthStore';
import { useCartStore } from '../store/useCartStore';

const navLinks = [
  { to: '/products', label: 'Products' },
  { to: '/solutions', label: 'Solutions' },
  { to: '/industries', label: 'Industries' },
  { to: '/configurator', label: 'Configurator' },
  { to: '/resources', label: 'Resources' },
  { to: '/about', label: 'About' },
  { to: '/contact', label: 'Contact' },
];

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const { user, clearAuth, isStaff } = useAuthStore();
  const itemCount = useCartStore((s) => s.cart.itemCount);
  const resetCart = useCartStore((s) => s.reset);
  const navigate = useNavigate();

  const handleLogout = () => {
    clearAuth();
    resetCart();
    navigate('/');
  };

  return (
    <header className="sticky top-0 z-40 border-b border-navy-700/80 bg-navy-900/95 backdrop-blur text-white">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link to="/" className="flex items-center gap-2.5 group">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-brand-500/15 border border-brand-400/40 text-brand-400 group-hover:bg-brand-500 group-hover:text-white transition-colors">
            <Cog className="h-5 w-5" />
          </div>
          <div className="leading-tight">
            <span className="block text-sm font-bold tracking-wide text-white">INGENIUM DRIVES</span>
            <span className="block text-[10px] font-mono uppercase tracking-[0.18em] text-steel-400">
              Motion Engineering
            </span>
          </div>
        </Link>

        <nav className="hidden lg:flex items-center gap-1">
          {navLinks.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              className={({ isActive }) =>
                `px-3 py-2 text-sm font-medium rounded-md transition-colors ${
                  isActive ? 'text-brand-400 bg-white/5' : 'text-steel-300 hover:text-white hover:bg-white/5'
                }`
              }
            >
              {link.label}
            </NavLink>
          ))}
        </nav>

        <div className="hidden lg:flex items-center gap-2.5">
          <Link
            to="/rfq"
            className="whitespace-nowrap shrink-0 rounded-md bg-brand-600 px-3.5 py-2 text-sm font-semibold text-white hover:bg-brand-500 transition-colors"
          >
            Request Quote
          </Link>

          <Link
            to="/cart"
            className="relative flex h-9 w-9 items-center justify-center rounded-md border border-navy-700 text-steel-200 hover:border-brand-400 hover:text-white transition-colors"
            aria-label="Shopping Cart"
          >
            <ShoppingCart className="h-4 w-4" />
            {itemCount > 0 && (
              <span className="absolute -right-1.5 -top-1.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-brand-500 px-1 text-[10px] font-bold text-white">
                {itemCount}
              </span>
            )}
          </Link>

          {user ? (
            <div className="flex items-center gap-2">
              {isStaff() && (
                <Link
                  to="/admin"
                  className="flex items-center gap-1 rounded-md border border-brand-500/40 bg-brand-500/10 px-2.5 py-1.5 text-xs font-semibold text-brand-300 hover:bg-brand-500/20"
                >
                  <ShieldCheck className="h-3.5 w-3.5" />
                  Admin
                </Link>
              )}
              <Link
                to="/account"
                className="flex items-center gap-1.5 rounded-md border border-navy-700 px-3 py-1.5 text-xs font-medium text-steel-200 hover:border-steel-500 hover:text-white"
              >
                <User className="h-3.5 w-3.5" />
                {user.fullName.split(' ')[0]}
              </Link>
              <button
                onClick={handleLogout}
                className="p-2 text-steel-400 hover:text-white"
                title="Sign out"
                aria-label="Sign out"
              >
                <LogOut className="h-4 w-4" />
              </button>
            </div>
          ) : (
            <Link
              to="/login"
              className="rounded-md border border-navy-700 px-3 py-1.5 text-sm font-medium text-steel-200 hover:border-steel-400 hover:text-white transition-colors"
            >
              Sign In
            </Link>
          )}
        </div>

        <button
          onClick={() => setOpen((v) => !v)}
          className="lg:hidden rounded-md p-2 text-steel-300 hover:bg-white/10 hover:text-white"
          aria-label="Toggle Menu"
        >
          {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {open && (
        <div className="lg:hidden border-t border-navy-700 bg-navy-900 px-4 py-4 space-y-2">
          {navLinks.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              onClick={() => setOpen(false)}
              className={({ isActive }) =>
                `block rounded-md px-3 py-2 text-sm font-medium ${
                  isActive ? 'bg-brand-600/20 text-brand-400' : 'text-steel-200 hover:bg-white/5'
                }`
              }
            >
              {link.label}
            </NavLink>
          ))}
          <div className="pt-2 border-t border-navy-700 flex flex-wrap gap-2">
            <Link
              to="/rfq"
              onClick={() => setOpen(false)}
              className="flex-1 text-center rounded-md bg-brand-600 px-3 py-2 text-sm font-semibold text-white"
            >
              Request Quote
            </Link>
            <Link
              to="/cart"
              onClick={() => setOpen(false)}
              className="rounded-md border border-navy-700 px-3 py-2 text-sm text-steel-200"
            >
              Cart ({itemCount})
            </Link>
            {user ? (
              <Link
                to={isStaff() ? '/admin' : '/account'}
                onClick={() => setOpen(false)}
                className="rounded-md border border-navy-700 px-3 py-2 text-sm text-steel-200"
              >
                Dashboard
              </Link>
            ) : (
              <Link
                to="/login"
                onClick={() => setOpen(false)}
                className="rounded-md border border-navy-700 px-3 py-2 text-sm text-steel-200"
              >
                Sign In
              </Link>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
