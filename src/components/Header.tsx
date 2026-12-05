import React, { useEffect, useState } from 'react';
import { Heart, Menu, Search, ShoppingBag, X } from 'lucide-react';
import { BagCategory, CurrencyCode } from '../types/shopify';
import { CURRENCY_CONFIG } from '../lib/shopify';

interface HeaderProps {
  cartCount: number;
  wishlistCount: number;
  currency: CurrencyCode;
  onCurrencyChange: (c: CurrencyCode) => void;
  onOpenCart: () => void;
  onOpenWishlist: () => void;
  onOpenSearch: () => void;
  onSelectCategory: (cat: BagCategory, scroll?: boolean) => void;
  onFilterNewArrivals: () => void;
  activeCategory: BagCategory;
}

export const Header: React.FC<HeaderProps> = ({
  cartCount,
  wishlistCount,
  currency,
  onCurrencyChange,
  onOpenCart,
  onOpenWishlist,
  onOpenSearch,
  onSelectCategory,
  onFilterNewArrivals,
  activeCategory,
}) => {
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 24);
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        onOpenSearch();
      }
      if (e.key === 'Escape') setMobileMenuOpen(false);
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [onOpenSearch]);

  const scrollToSection = (id: string) => {
    setMobileMenuOpen(false);
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <>
      {/* Announcement Bar */}
      <div className="bg-espresso text-ivory text-[10px] sm:text-[11px] tracking-[0.18em] uppercase">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-8 h-9 flex items-center justify-between gap-4">
          <span className="hidden md:inline-block text-ivory/60">
            Automne / Hiver 2026
          </span>
          <p className="truncate text-center flex-1 text-ivory/90 font-light">
            Complimentary express delivery &amp; monogramming on orders over $750 · Code{' '}
            <span className="font-medium text-ivory tracking-[0.2em]">SOREL10</span>
          </p>
          <div className="flex items-center shrink-0">
            <label htmlFor="currency-select" className="sr-only">
              Currency
            </label>
            <select
              id="currency-select"
              value={currency}
              onChange={(e) => onCurrencyChange(e.target.value as CurrencyCode)}
              className="bg-transparent text-ivory/90 text-[10px] sm:text-[11px] tracking-[0.16em] uppercase cursor-pointer pr-1 hover:text-ivory transition-colors"
            >
              {(Object.keys(CURRENCY_CONFIG) as CurrencyCode[]).map((code) => (
                <option key={code} value={code} className="bg-espresso text-ivory">
                  {CURRENCY_CONFIG[code].label}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Main Sticky Header */}
      <header
        className={`sticky top-0 z-40 transition-all duration-300 border-b ${
          scrolled
            ? 'bg-ivory/95 backdrop-blur-md border-stone-border'
            : 'bg-ivory border-stone-border/70'
        }`}
      >
        <div className="max-w-[1440px] mx-auto px-4 sm:px-8 h-16 md:h-[74px] grid grid-cols-3 items-center">
          {/* Left Navigation */}
          <div className="flex items-center gap-6 lg:gap-8">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="lg:hidden p-1.5 -ml-1.5 text-espresso hover:text-brass transition-colors"
              aria-label="Open navigation menu"
            >
              <Menu className="w-5 h-5 stroke-[1.4]" />
            </button>

            <nav className="hidden lg:flex items-center gap-7" aria-label="Primary navigation">
              <button
                type="button"
                onClick={() => onSelectCategory('All', true)}
                data-active={activeCategory === 'All'}
                className="editorial-link text-[11px] uppercase tracking-[0.18em] text-espresso/85 hover:text-espresso font-normal transition-colors"
              >
                Collections
              </button>
              <button
                type="button"
                onClick={onFilterNewArrivals}
                className="editorial-link text-[11px] uppercase tracking-[0.18em] text-espresso/85 hover:text-espresso font-normal transition-colors"
              >
                New In
              </button>
              <button
                type="button"
                onClick={() => onSelectCategory('Evening & Mini', true)}
                data-active={activeCategory === 'Evening & Mini'}
                className="editorial-link text-[11px] uppercase tracking-[0.18em] text-espresso/85 hover:text-espresso font-normal transition-colors"
              >
                Evening
              </button>
              <button
                type="button"
                onClick={() => scrollToSection('atelier')}
                className="editorial-link text-[11px] uppercase tracking-[0.18em] text-espresso/85 hover:text-espresso font-normal transition-colors"
              >
                Atelier
              </button>
            </nav>
          </div>

          {/* Center Brand Wordmark */}
          <a
            href="#top"
            onClick={(e) => {
              e.preventDefault();
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="flex flex-col items-center justify-center group select-none"
          >
            <span className="font-serif text-[20px] sm:text-[24px] md:text-[26px] tracking-[0.28em] font-normal text-espresso leading-none pl-[0.28em]">
              MAISON SOREL
            </span>
            <span className="text-[8.5px] sm:text-[9px] tracking-[0.38em] uppercase text-stone-muted mt-1 pl-[0.38em]">
              Paris
            </span>
          </a>

          {/* Right Utility Actions */}
          <div className="flex items-center justify-end gap-3 sm:gap-5">
            <button
              type="button"
              onClick={onOpenSearch}
              className="flex items-center gap-2 p-1.5 text-espresso/85 hover:text-espresso transition-colors"
              aria-label="Search collection (Cmd+K)"
            >
              <Search className="w-[18px] h-[18px] stroke-[1.4]" />
              <span className="hidden xl:inline text-[11px] uppercase tracking-[0.16em]">
                Search
              </span>
            </button>

            <button
              type="button"
              onClick={onOpenWishlist}
              className="relative p-1.5 text-espresso/85 hover:text-espresso transition-colors"
              aria-label={`Saved pieces (${wishlistCount})`}
            >
              <Heart className="w-[18px] h-[18px] stroke-[1.4]" />
              {wishlistCount > 0 && (
                <span className="absolute -top-0.5 -right-0.5 min-w-[16px] h-[16px] px-1 rounded-full bg-brass text-ivory text-[9px] font-medium flex items-center justify-center font-numeric">
                  {wishlistCount}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={onOpenCart}
              className="relative flex items-center gap-2 p-1.5 -mr-1.5 text-espresso hover:text-brass transition-colors"
              aria-label={`Shopping bag (${cartCount})`}
            >
              <ShoppingBag className="w-[18px] h-[18px] stroke-[1.4]" />
              <span className="hidden sm:inline text-[11px] uppercase tracking-[0.16em] font-numeric">
                Bag ({cartCount})
              </span>
              {cartCount > 0 && (
                <span className="sm:hidden absolute -top-0.5 -right-0.5 min-w-[16px] h-[16px] px-1 rounded-full bg-espresso text-ivory text-[9px] font-medium flex items-center justify-center font-numeric">
                  {cartCount}
                </span>
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-espresso/45 backdrop-blur-[2px]"
            onClick={() => setMobileMenuOpen(false)}
          />
          <aside className="relative z-10 w-[85%] max-w-sm bg-ivory h-full flex flex-col justify-between p-6 border-r border-stone-border">
            <div>
              <div className="flex items-center justify-between pb-6 border-b border-stone-border">
                <span className="font-serif text-lg tracking-[0.26em] uppercase">
                  Maison Sorel
                </span>
                <button
                  type="button"
                  onClick={() => setMobileMenuOpen(false)}
                  className="p-1.5 text-espresso"
                  aria-label="Close navigation menu"
                >
                  <X className="w-5 h-5 stroke-[1.4]" />
                </button>
              </div>

              <div className="mt-8 space-y-6">
                <div>
                  <p className="text-[10px] uppercase tracking-[0.22em] text-stone-muted mb-4">
                    Handbag Collections
                  </p>
                  <ul className="space-y-3.5">
                    {(
                      [
                        'All',
                        'Totes',
                        'Shoulder',
                        'Top Handle',
                        'Crossbody',
                        'Evening & Mini',
                      ] as BagCategory[]
                    ).map((cat) => (
                      <li key={cat}>
                        <button
                          type="button"
                          onClick={() => {
                            onSelectCategory(cat, true);
                            setMobileMenuOpen(false);
                          }}
                          className={`font-serif text-2xl transition-colors ${
                            activeCategory === cat
                              ? 'text-espresso italic'
                              : 'text-espresso/75 hover:text-espresso'
                          }`}
                        >
                          {cat === 'All' ? 'All 20 Silhouettes' : cat}
                        </button>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="pt-6 border-t border-stone-border space-y-3">
                  <button
                    type="button"
                    onClick={() => {
                      onFilterNewArrivals();
                      setMobileMenuOpen(false);
                    }}
                    className="block text-[11px] uppercase tracking-[0.2em] text-espresso/85 hover:text-espresso"
                  >
                    New Arrivals
                  </button>
                  <button
                    type="button"
                    onClick={() => scrollToSection('atelier')}
                    className="block text-[11px] uppercase tracking-[0.2em] text-espresso/85 hover:text-espresso"
                  >
                    The Paris Atelier
                  </button>
                  <button
                    type="button"
                    onClick={() => scrollToSection('nocturne')}
                    className="block text-[11px] uppercase tracking-[0.2em] text-espresso/85 hover:text-espresso"
                  >
                    Nocturne Capsule
                  </button>
                </div>
              </div>
            </div>

            <div className="pt-6 border-t border-stone-border text-[11px] text-stone-muted space-y-1">
              <p className="uppercase tracking-[0.18em] text-espresso">14 Rue Saint-Honoré</p>
              <p>75001 Paris · Mon–Sat 10:00–19:30</p>
            </div>
          </aside>
        </div>
      )}
    </>
  );
};
