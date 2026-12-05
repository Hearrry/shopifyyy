import React, { useState } from 'react';
import { ArrowRight, Check, Download } from 'lucide-react';
import { BagCategory, Product } from '../types/shopify';
import { buildShopifyCsv } from '../lib/shopify';

interface FooterProps {
  products: Product[];
  onSelectCategory: (cat: BagCategory, scroll?: boolean) => void;
}

export const Footer: React.FC<FooterProps> = ({ products, onSelectCategory }) => {
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.includes('@')) return;
    setSubscribed(true);
    setEmail('');
  };

  const handleDownloadCsv = () => {
    const csv = buildShopifyCsv(products, window.location.origin);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'maison-sorel-shopify-20-bags.csv';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <footer className="bg-espresso text-ivory">
      {/* Private Client Newsletter Band */}
      <div className="border-b border-ivory/15">
        <div className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12 py-14 sm:py-16 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-6">
            <p className="text-[10px] uppercase tracking-[0.26em] text-brass-light mb-2.5">
              Private Client Circle
            </p>
            <h2 className="font-serif font-light text-[30px] sm:text-[36px] leading-tight text-ivory">
              Receive private access &amp; <span className="italic">10% welcome privilege.</span>
            </h2>
          </div>

          <div className="lg:col-span-6 lg:flex lg:justify-end">
            {subscribed ? (
              <div className="w-full max-w-md border border-brass-light/50 bg-ivory/5 px-5 py-4 flex items-center gap-3">
                <Check className="w-4 h-4 text-brass-light shrink-0" />
                <p className="text-[12.5px] font-light text-ivory/90">
                  Welcome to Maison Sorel. Use code{' '}
                  <strong className="text-ivory tracking-[0.18em] font-medium">
                    SOREL10
                  </strong>{' '}
                  in your shopping bag.
                </p>
              </div>
            ) : (
              <form
                onSubmit={handleSubscribe}
                className="w-full max-w-md flex border-b border-ivory/35 focus-within:border-ivory transition-colors pb-2"
              >
                <label htmlFor="newsletter-email" className="sr-only">
                  Email address
                </label>
                <input
                  id="newsletter-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Your email address"
                  className="flex-1 bg-transparent text-[13.5px] text-ivory placeholder:text-ivory/45 pr-3"
                />
                <button
                  type="submit"
                  className="inline-flex items-center gap-2 text-[11px] uppercase tracking-[0.2em] text-ivory hover:text-brass-light transition-colors shrink-0"
                >
                  <span>Join</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </form>
            )}
          </div>
        </div>
      </div>

      {/* Main 4-Column Links */}
      <div className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12 py-14 grid grid-cols-2 md:grid-cols-4 gap-10 text-[12.5px]">
        <div className="col-span-2 md:col-span-1 space-y-4">
          <div>
            <p className="font-serif text-[22px] tracking-[0.26em] uppercase text-ivory">
              Maison Sorel
            </p>
            <p className="text-[9px] tracking-[0.38em] uppercase text-ivory/50 mt-1">
              Paris · Est. 2016
            </p>
          </div>
          <p className="text-ivory/60 font-light leading-[1.7] max-w-[260px]">
            Independent Parisian leather goods house crafting numbered women’s handbags
            from LWG Gold-certified Italian and Spanish hides.
          </p>
        </div>

        <div>
          <h3 className="text-[10.5px] uppercase tracking-[0.22em] text-ivory/90 mb-4">
            Collections
          </h3>
          <ul className="space-y-2.5 text-ivory/60 font-light">
            {(
              ['All', 'Totes', 'Shoulder', 'Top Handle', 'Crossbody', 'Evening & Mini'] as BagCategory[]
            ).map((cat) => (
              <li key={cat}>
                <button
                  type="button"
                  onClick={() => onSelectCategory(cat, true)}
                  className="hover:text-ivory transition-colors"
                >
                  {cat === 'All' ? 'All 20 Silhouettes' : cat}
                </button>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h3 className="text-[10.5px] uppercase tracking-[0.22em] text-ivory/90 mb-4">
            Client Services
          </h3>
          <ul className="space-y-2.5 text-ivory/60 font-light">
            <li>Shipping &amp; Duties</li>
            <li>30-Day Atelier Returns</li>
            <li>Complimentary Monogramming</li>
            <li>Lifetime Leather Care</li>
            <li>
              <button
                type="button"
                onClick={handleDownloadCsv}
                className="inline-flex items-center gap-1.5 text-brass-light/90 hover:text-ivory transition-colors pt-1"
              >
                <Download className="w-3 h-3" />
                <span>Shopify Catalog CSV (20)</span>
              </button>
            </li>
          </ul>
        </div>

        <div>
          <h3 className="text-[10.5px] uppercase tracking-[0.22em] text-ivory/90 mb-4">
            Flagship Salons
          </h3>
          <ul className="space-y-3 text-ivory/60 font-light leading-snug">
            <li>
              <span className="text-ivory/90 block">Paris</span>
              14 Rue Saint-Honoré, 75001
            </li>
            <li>
              <span className="text-ivory/90 block">Milan</span>
              Via Solferino 18, 20121
            </li>
            <li>
              <span className="text-ivory/90 block">London</span>
              27 Mount Street, Mayfair
            </li>
            <li>
              <span className="text-ivory/90 block">Concierge</span>
              concierge@maisonsorel.com
            </li>
          </ul>
        </div>
      </div>

      {/* Bottom Legal & Payment Bar */}
      <div className="border-t border-ivory/10">
        <div className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12 py-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-[10.5px] text-ivory/45">
          <p>© 2026 Maison Sorel Paris. Powered by Shopify Storefront Architecture.</p>
          <div className="flex flex-wrap items-center gap-2 uppercase tracking-[0.14em] text-[9.5px]">
            {['Shop Pay', 'Visa', 'Mastercard', 'Amex', 'Apple Pay'].map((m) => (
              <span
                key={m}
                className="px-2 py-0.5 border border-ivory/20 text-ivory/65"
              >
                {m}
              </span>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
};
