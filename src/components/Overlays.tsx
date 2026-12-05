import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Check, Heart, Search, ShoppingBag, Trash2, X } from 'lucide-react';
import { CurrencyCode, Product, ProductVariant } from '../types/shopify';
import { formatMoney } from '../lib/shopify';

/* ======================== WISHLIST DRAWER ======================== */

interface WishlistDrawerProps {
  isOpen: boolean;
  products: Product[];
  currency: CurrencyCode;
  onClose: () => void;
  onRemove: (productId: string) => void;
  onMoveToBag: (product: Product, variant: ProductVariant) => void;
  onOpenProduct: (product: Product) => void;
}

export const WishlistDrawer: React.FC<WishlistDrawerProps> = ({
  isOpen,
  products,
  currency,
  onClose,
  onRemove,
  onMoveToBag,
  onOpenProduct,
}) => {
  useEffect(() => {
    if (!isOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener('keydown', onKey);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-label="Saved pieces"
    >
      <div
        className="fixed inset-0 bg-espresso/45 backdrop-blur-[2px]"
        onClick={onClose}
      />
      <aside className="relative z-10 w-full max-w-[420px] bg-ivory h-full flex flex-col border-l border-stone-border animate-slideInRight">
        <div className="px-6 py-5 border-b border-stone-border flex items-center justify-between">
          <div className="flex items-baseline gap-2.5">
            <h2 className="font-serif text-[24px] text-espresso">Saved Pieces</h2>
            <span className="text-[11px] uppercase tracking-[0.18em] text-stone-muted font-numeric">
              ({products.length})
            </span>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 text-espresso hover:text-brass transition-colors"
            aria-label="Close saved pieces"
          >
            <X className="w-5 h-5 stroke-[1.4]" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-5">
          {products.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center py-12">
              <div className="w-14 h-14 rounded-full bg-parchment flex items-center justify-center mb-5">
                <Heart className="w-6 h-6 stroke-[1.2] text-stone-muted" />
              </div>
              <p className="font-serif text-[23px] text-espresso">No saved silhouettes</p>
              <p className="text-[13px] text-stone-muted font-light mt-2 max-w-[240px]">
                Tap the heart icon on any handbag to build your private wishlist.
              </p>
            </div>
          ) : (
            <ul className="divide-y divide-stone-border">
              {products.map((p) => (
                <li key={p.id} className="py-4 first:pt-0 flex gap-4">
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onOpenProduct(p);
                    }}
                    className="shrink-0"
                  >
                    <img
                      src={p.images[0].src}
                      alt={p.title}
                      className="w-20 h-[100px] object-cover bg-parchment"
                    />
                  </button>
                  <div className="flex-1 min-w-0 flex flex-col justify-between">
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            onClose();
                            onOpenProduct(p);
                          }}
                          className="font-serif text-[18px] text-espresso text-left truncate hover:text-brass"
                        >
                          {p.title}
                        </button>
                        <button
                          type="button"
                          onClick={() => onRemove(p.id)}
                          className="p-1 text-stone-soft hover:text-espresso"
                          aria-label={`Remove ${p.title}`}
                        >
                          <Trash2 className="w-3.5 h-3.5 stroke-[1.4]" />
                        </button>
                      </div>
                      <p className="text-[11.5px] text-stone-muted mt-0.5">
                        {p.category} · {p.primaryColor}
                      </p>
                      <p className="text-[13px] font-numeric text-espresso mt-1">
                        {formatMoney(p.price, currency)}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => onMoveToBag(p, p.variants[0])}
                      className="mt-2.5 w-full py-2 border border-espresso text-[10px] uppercase tracking-[0.18em] text-espresso hover:bg-espresso hover:text-ivory transition-colors inline-flex items-center justify-center gap-1.5"
                    >
                      <ShoppingBag className="w-3 h-3 stroke-[1.5]" />
                      <span>Add to Bag</span>
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </aside>
    </div>
  );
};

/* ======================== PREDICTIVE SEARCH MODAL ======================== */

interface SearchModalProps {
  isOpen: boolean;
  products: Product[];
  currency: CurrencyCode;
  onClose: () => void;
  onSelectProduct: (product: Product) => void;
}

const TRENDING = ['Cognac', 'Suede', 'Noir', 'Emerald', 'Satin Clutch', 'Top Handle', 'Croc'];

export const SearchModal: React.FC<SearchModalProps> = ({
  isOpen,
  products,
  currency,
  onClose,
  onSelectProduct,
}) => {
  const [query, setQuery] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!isOpen) return;
    setQuery('');
    const t = window.setTimeout(() => inputRef.current?.focus(), 60);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      window.clearTimeout(t);
      window.removeEventListener('keydown', onKey);
    };
  }, [isOpen, onClose]);

  const matches = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return products.slice(0, 6);
    return products.filter((p) => {
      const hay = [
        p.title,
        p.subtitle,
        p.category,
        p.primaryColor,
        p.materialGroup,
        p.leatherOrigin,
        ...p.tags,
        ...p.variants.map((v) => `${v.colorName} ${v.sku}`),
      ]
        .join(' ')
        .toLowerCase();
      return hay.includes(q);
    });
  }, [query, products]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex flex-col"
      role="dialog"
      aria-modal="true"
      aria-label="Search handbags"
    >
      <div
        className="fixed inset-0 bg-espresso/50 backdrop-blur-[2px]"
        onClick={onClose}
      />
      <div className="relative z-10 w-full bg-ivory border-b border-stone-border shadow-sm max-h-[86vh] overflow-y-auto">
        <div className="max-w-[1100px] mx-auto px-5 sm:px-8 py-6">
          <div className="flex items-center gap-4 border-b border-espresso pb-3">
            <Search className="w-5 h-5 stroke-[1.4] text-espresso shrink-0" />
            <input
              ref={inputRef}
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search silhouettes, leather, colorways, or SKU…"
              className="flex-1 bg-transparent font-serif text-[22px] sm:text-[26px] text-espresso placeholder:text-stone-soft"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                className="text-[10.5px] uppercase tracking-[0.18em] text-stone-muted hover:text-espresso"
              >
                Clear
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              className="p-1 text-espresso hover:text-brass"
              aria-label="Close search"
            >
              <X className="w-5 h-5 stroke-[1.5]" />
            </button>
          </div>

          <div className="mt-4 flex flex-wrap items-center gap-2">
            <span className="text-[10px] uppercase tracking-[0.2em] text-stone-muted mr-1">
              Suggested:
            </span>
            {TRENDING.map((term) => (
              <button
                key={term}
                type="button"
                onClick={() => setQuery(term)}
                className="px-3 py-1 border border-stone-border text-[11px] text-espresso/80 hover:border-espresso hover:text-espresso transition-colors"
              >
                {term}
              </button>
            ))}
          </div>

          <div className="mt-7">
            <p className="text-[10px] uppercase tracking-[0.22em] text-stone-muted mb-4 font-numeric">
              {query.trim()
                ? `${matches.length} ${matches.length === 1 ? 'silhouette' : 'silhouettes'} matching “${query.trim()}”`
                : 'Featured Silhouettes'}
            </p>

            {matches.length === 0 ? (
              <p className="py-10 text-center font-serif text-[22px] text-stone-muted">
                No pieces matched that query. Try searching by silhouette or leather tone.
              </p>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-4">
                {matches.slice(0, 12).map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => {
                      onClose();
                      onSelectProduct(p);
                    }}
                    className="group text-left"
                  >
                    <div className="aspect-[4/5] bg-parchment overflow-hidden mb-2">
                      <img
                        src={p.images[0].src}
                        alt={p.title}
                        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                    </div>
                    <p className="font-serif text-[15px] text-espresso truncate group-hover:text-brass">
                      {p.title}
                    </p>
                    <p className="text-[11px] text-stone-muted font-numeric">
                      {formatMoney(p.price, currency)}
                    </p>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

/* ======================== TOAST NOTIFICATION ======================== */

export const Toast: React.FC<{
  message: string | null;
  actionLabel?: string;
  onAction?: () => void;
}> = ({ message, actionLabel, onAction }) => {
  if (!message) return null;
  return (
    <div className="fixed bottom-5 right-5 z-40 max-w-sm bg-espresso text-ivory px-4 py-3 border border-espresso-soft shadow-lg flex items-center gap-3 animate-fadeUp">
      <Check className="w-4 h-4 text-brass-light shrink-0" />
      <span className="text-[12px] tracking-[0.02em] font-light">{message}</span>
      {actionLabel && onAction && (
        <button
          type="button"
          onClick={onAction}
          className="ml-2 text-[10.5px] uppercase tracking-[0.18em] text-brass-light hover:text-ivory underline shrink-0"
        >
          {actionLabel}
        </button>
      )}
    </div>
  );
};
