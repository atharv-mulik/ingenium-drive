import { Link } from 'react-router-dom';
import { Cog, Mail, MapPin, Phone } from 'lucide-react';
import { COMPANY_INFO } from '../utils/format';

export default function Footer() {
  return (
    <footer className="border-t border-navy-700 bg-navy-950 text-steel-300">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-4">
          <div className="space-y-4">
            <Link to="/" className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-brand-500/15 border border-brand-400/40 text-brand-400">
                <Cog className="h-5 w-5" />
              </div>
              <div>
                <div className="text-sm font-bold tracking-wide text-white">INGENIUM DRIVES</div>
                <div className="text-[10px] font-mono uppercase tracking-[0.18em] text-steel-400">
                  Pune, India
                </div>
              </div>
            </Link>
            <p className="text-sm leading-relaxed text-steel-400">
              Industrial motion control, precision planetary gearboxes (S38, S44, S58), brushed &amp; BLDC motors,
              mobile robot kits, and custom drive solutions engineered for robotics, AGVs, AMRs, and automation.
            </p>
          </div>

          <div>
            <h3 className="text-xs font-mono uppercase tracking-wider text-white mb-4">Catalogue</h3>
            <ul className="space-y-2.5 text-sm">
              <li><Link to="/products?category=planetary-gearboxes" className="hover:text-brand-400">Planetary Gearboxes</Link></li>
              <li><Link to="/products?category=bldc-motors" className="hover:text-brand-400">BLDC Motors</Link></li>
              <li><Link to="/products?category=dc-motors" className="hover:text-brand-400">DC Motors</Link></li>
              <li><Link to="/products?category=geared-motors" className="hover:text-brand-400">Geared Motors</Link></li>
              <li><Link to="/products?category=mobile-robot-kits" className="hover:text-brand-400">Mobile Robot Kits</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-mono uppercase tracking-wider text-white mb-4">Engineering</h3>
            <ul className="space-y-2.5 text-sm">
              <li><Link to="/solutions" className="hover:text-brand-400">Custom Drive Solutions</Link></li>
              <li><Link to="/configurator" className="hover:text-brand-400">Smart Drive Configurator</Link></li>
              <li><Link to="/rfq" className="hover:text-brand-400">Request for Quotation</Link></li>
              <li><Link to="/industries" className="hover:text-brand-400">Industries Served</Link></li>
              <li><Link to="/resources" className="hover:text-brand-400">Technical Resources</Link></li>
            </ul>
          </div>

          <div className="space-y-3 text-sm">
            <h3 className="text-xs font-mono uppercase tracking-wider text-white mb-4">Contact</h3>
            <p className="flex items-start gap-2.5 text-steel-400">
              <MapPin className="h-4 w-4 shrink-0 text-brand-400 mt-0.5" />
              <span>{COMPANY_INFO.address}</span>
            </p>
            <p className="flex items-center gap-2.5">
              <Phone className="h-4 w-4 shrink-0 text-brand-400" />
              <a href="tel:+917770048249" className="hover:text-white">{COMPANY_INFO.phone}</a>
            </p>
            <p className="flex items-center gap-2.5">
              <Mail className="h-4 w-4 shrink-0 text-brand-400" />
              <a href={`mailto:${COMPANY_INFO.salesEmail}`} className="hover:text-white">{COMPANY_INFO.salesEmail}</a>
            </p>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-navy-800 pt-6 pb-8 text-xs text-steel-500 sm:flex-row sm:pr-44">
          <p>&copy; {new Date().getFullYear()} Ingenium Drives. All rights reserved.</p>
          <p>Demo pricing/stock indicators apply where formal quotation confirmation is required.</p>
        </div>
      </div>
    </footer>
  );
}
