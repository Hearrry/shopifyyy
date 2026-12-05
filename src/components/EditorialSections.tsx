import React from 'react';
import { ArrowRight, Award, Globe, RotateCcw, Sparkles } from 'lucide-react';
import { BagCategory, CurrencyCode, Product } from '../types/shopify';
import { COLLECTIONS } from '../data/products';
import { formatMoney } from '../lib/shopify';

interface CollectionStripProps {
  products: Product[];
  activeCategory: BagCategory;
  onSelectCategory: (cat: BagCategory, scroll?: boolean) => void;
}

export const CollectionStrip: React.FC<CollectionStripProps> = ({
  products,
  activeCategory,
  onSelectCategory,
}) => {
  const getCount = (cat: BagCategory) =>
    cat === 'All' ? products.length : products.filter((p) => p.category === cat).length;

  return (
    <section
      aria-label="Shop by collection"
      className="max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-12 pt-14 sm:pt-20 pb-6"
    >
      <div className="flex items-end justify-between mb-6">
        <div>
          <p className="text-[10.5px] uppercase tracking-[0.22em] text-stone-muted">
            Curated Index
          </p>
          <h2 className="font-serif text-[28px] sm:text-[34px] font-light text-espresso leading-tight mt-1">
            Shop by Silhouette
          </h2>
        </div>
        <span className="hidden sm:inline text-[11px] uppercase tracking-[0.18em] text-stone-muted font-numeric">
          5 Categories · 20 Pieces
        </span>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 sm:gap-4">
        {COLLECTIONS.map((col) => {
          const isActive = activeCategory === col.id;
          return (
            <button
              key={col.id}
              type="button"
              onClick={() => onSelectCategory(col.id, true)}
              className={`group text-left transition-all duration-300 border p-2.5 ${
                isActive
                  ? 'border-espresso bg-linen'
                  : 'border-stone-border/80 bg-ivory hover:border-espresso/40'
              }`}
            >
              <div className="aspect-square overflow-hidden bg-parchment mb-3">
                <img
                  src={col.coverImage}
                  alt={col.label}
                  className="w-full h-full object-cover transition-transform duration-700 ease-luxury group-hover:scale-105"
                />
              </div>
              <div className="flex items-baseline justify-between gap-1">
                <span
                  className={`font-serif text-[16px] leading-snug ${
                    isActive ? 'text-espresso italic' : 'text-espresso'
                  }`}
                >
                  {col.label}
                </span>
                <span className="text-[10px] text-stone-muted font-numeric">
                  ({getCount(col.id)})
                </span>
              </div>
              <p className="text-[11px] text-stone-muted font-light truncate mt-0.5">
                {col.shortDesc}
              </p>
            </button>
          );
        })}
      </div>
    </section>
  );
};

export const AtelierSection: React.FC<{ onExploreIcons: () => void }> = ({
  onExploreIcons,
}) => {
  return (
    <section
      id="atelier"
      className="border-y border-stone-border bg-linen/75 my-20 sm:my-24"
    >
      <div className="max-w-[1440px] mx-auto grid grid-cols-1 lg:grid-cols-12">
        <div className="lg:col-span-7 relative min-h-[340px] sm:min-h-[460px] lg:min-h-[580px] overflow-hidden bg-parchment">
          <img
            src="/images/atelier-craft.jpg"
            alt="Master leather artisan hand saddle-stitching cognac Italian calfskin in sunlit Paris atelier"
            loading="lazy"
            className="w-full h-full object-cover"
          />
        </div>

        <div className="lg:col-span-5 px-6 sm:px-12 lg:px-14 py-12 sm:py-16 flex flex-col justify-center">
          <p className="text-[10.5px] uppercase tracking-[0.24em] text-brass mb-4">
            Savoir-Faire · Since 2016
          </p>
          <h2 className="font-serif font-light text-[36px] sm:text-[44px] leading-[1.06] text-espresso">
            Every seam signed
            <br />
            <span className="italic">by a single hand.</span>
          </h2>
          <p className="mt-6 text-[14px] leading-[1.8] text-stone-muted font-light">
            Our twenty permanent silhouettes are cut solely from Leather Working
            Group Gold-certified hides in Tuscany and Ubrique. Edges are bevelled,
            sanded, and hand-painted up to five times, then finished with
            waxed French linen thread designed to deepen in beauty over decades.
          </p>

          <div className="mt-9 pt-8 border-t border-stone-border grid grid-cols-3 gap-4">
            <div>
              <p className="font-serif text-[28px] sm:text-[32px] font-light text-espresso font-numeric leading-none">
                34 hrs
              </p>
              <p className="text-[10px] uppercase tracking-[0.16em] text-stone-muted mt-2">
                Hand Assembly
              </p>
            </div>
            <div>
              <p className="font-serif text-[28px] sm:text-[32px] font-light text-espresso font-numeric leading-none">
                100%
              </p>
              <p className="text-[10px] uppercase tracking-[0.16em] text-stone-muted mt-2">
                LWG Calfskin
              </p>
            </div>
            <div>
              <p className="font-serif text-[28px] sm:text-[32px] font-light text-espresso leading-none">
                Lifetime
              </p>
              <p className="text-[10px] uppercase tracking-[0.16em] text-stone-muted mt-2">
                Atelier Repair
              </p>
            </div>
          </div>

          <div className="mt-9">
            <button
              type="button"
              onClick={onExploreIcons}
              className="group inline-flex items-center gap-3 border border-espresso px-7 py-3 text-[11px] uppercase tracking-[0.2em] text-espresso hover:bg-espresso hover:text-ivory transition-colors duration-300"
            >
              <span>View Top Handle Icons</span>
              <ArrowRight className="w-3.5 h-3.5 stroke-[1.5] transition-transform duration-300 group-hover:translate-x-1" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};

interface NocturneBannerProps {
  eveningProducts: Product[];
  currency: CurrencyCode;
  onShopEvening: () => void;
  onOpenProduct: (product: Product) => void;
}

export const NocturneBanner: React.FC<NocturneBannerProps> = ({
  eveningProducts,
  currency,
  onShopEvening,
  onOpenProduct,
}) => {
  return (
    <section id="nocturne" className="max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-12 pb-20">
      <div className="relative overflow-hidden bg-espresso-deep min-h-[440px] sm:min-h-[500px] flex items-center">
        <img
          src="/images/evening-campaign.jpg"
          alt="Champagne gold satin clutch and obsidian lacquer minaudière on dark marble by candlelight"
          loading="lazy"
          className="absolute inset-0 w-full h-full object-cover object-center opacity-90"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-r from-[#0F0D0B]/90 via-[#0F0D0B]/60 to-transparent"
        />

        <div className="relative z-10 px-7 sm:px-14 lg:px-20 py-14 max-w-xl">
          <p className="text-[10.5px] uppercase tracking-[0.26em] text-brass-light mb-4">
            The Evening Edit · 4 Silhouettes
          </p>
          <h2 className="font-serif font-light text-[40px] sm:text-[54px] leading-[1.02] text-ivory">
            Nocturne <span className="italic">after dark</span>
          </h2>
          <p className="mt-4 text-[14px] leading-[1.75] text-ivory/75 font-light">
            Como duchesse silk satin, metallic pleated lambskin, and twelve-coat
            piano-black lacquer minaudières proportioned for candlelit evenings.
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-6">
            <button
              type="button"
              onClick={onShopEvening}
              className="group inline-flex items-center gap-3 bg-ivory text-espresso px-7 py-3.5 text-[11px] uppercase tracking-[0.2em] hover:bg-parchment transition-colors"
            >
              <span>Shop Evening &amp; Mini</span>
              <ArrowRight className="w-3.5 h-3.5 stroke-[1.5] transition-transform duration-300 group-hover:translate-x-1" />
            </button>
          </div>
        </div>
      </div>

      {/* Subtle 4-item inline caption link bar beneath campaign */}
      <div className="grid grid-cols-2 lg:grid-cols-4 border-x border-b border-stone-border bg-ivory divide-y lg:divide-y-0 divide-x divide-stone-border">
        {eveningProducts.slice(0, 4).map((p) => (
          <button
            key={p.id}
            type="button"
            onClick={() => onOpenProduct(p)}
            className="flex items-center gap-3.5 p-4 text-left hover:bg-linen transition-colors group"
          >
            <img
              src={p.images[0].src}
              alt={p.title}
              className="w-12 h-14 object-cover bg-parchment shrink-0"
            />
            <div className="min-w-0">
              <p className="font-serif text-[16px] text-espresso truncate group-hover:text-brass transition-colors">
                {p.title}
              </p>
              <p className="text-[11.5px] text-stone-muted font-numeric mt-0.5">
                {formatMoney(p.price, currency)}
              </p>
            </div>
          </button>
        ))}
      </div>
    </section>
  );
};

export const MaisonServicesStrip: React.FC = () => {
  const pillars = [
    {
      icon: Globe,
      title: 'Express Worldwide',
      desc: 'Complimentary insured DHL Express delivery on orders over $750.',
    },
    {
      icon: Sparkles,
      title: 'Bespoke Monogramming',
      desc: 'Complimentary blind-debossed initials on every eligible leather bag.',
    },
    {
      icon: RotateCcw,
      title: '30-Day Atelier Returns',
      desc: 'Effortless returns and complimentary colorway exchanges worldwide.',
    },
    {
      icon: Award,
      title: 'Lifetime Leather Care',
      desc: 'Complimentary stitching repair & biennial conditioning in Paris.',
    },
  ];

  return (
    <section className="border-t border-stone-border bg-linen/60">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-12 py-12 sm:py-14 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 lg:gap-10">
        {pillars.map(({ icon: Icon, title, desc }) => (
          <div key={title} className="flex items-start gap-4">
            <Icon className="w-5 h-5 stroke-[1.25] text-brass shrink-0 mt-0.5" />
            <div>
              <h3 className="text-[11px] uppercase tracking-[0.2em] text-espresso font-medium">
                {title}
              </h3>
              <p className="text-[12.5px] text-stone-muted font-light leading-[1.65] mt-1.5">
                {desc}
              </p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
};
