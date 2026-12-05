import React, { useEffect, useState } from 'react';
import {
  ArrowRight,
  Gift,
  Lock,
  Minus,
  Plus,
  ShoppingBag,
  Sparkles,
  Tag,
  Trash2,
  X,
} from 'lucide-react';
import { CartItem, CurrencyCode, Product, ProductVariant } from '../types/shopify';
import {
  FREE_SHIPPING_THRESHOLD_USD,
  formatMoney,
  validatePromoCode,
} from '../lib/shopify';

interface CartDrawerProps {
  isOpen: boolean;
  items: CartItem[];
  currency: CurrencyCode;
  upsellProducts: Product[];
  giftWrap: boolean;
  giftNote: string;
  appliedPromo: { code: string; discountUsd: number } | null;
  onClose: () => void;
  onUpdateQty: (key: string, qty: number) => void;
  onRemoveItem: (key: string) => void;
  onToggleGiftWrap: (enabled: boolean) => void;
  onChangeGiftNote: (note: string) => void;
  onApplyPromo: (promo: { code: string; discountUsd: number } | null) => void;
  onQuickAdd: (product: Product, variant: ProductVariant) => void;
  onProceedToCheckout: () => void;
}

export const CartDrawer: React.FC<CartDrawerProps> = ({
  isOpen,
  items,
  currency,
  upsellProducts,
  giftWrap,
  giftNote,
  appliedPromo,
  onClose,
  onUpdateQty,
  onRemoveItem,
  onToggleGiftWrap,
  onChangeGiftNote,
  onApplyPromo,
  onQuickAdd,
  onProceedToCheckout,
}) => {
  const [promoInput, setPromoInput] = useState('');
  const [promoFeedback, setPromoFeedback] = useState<{
    type: 'ok' | 'err';
    text: string;
  } | null>(null);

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

  const subtotalUsd = items.reduce(
    (sum, item) => sum + item.variant.price * item.quantity,
    0
  );

  // Recalculate active discount if cart changes
  const activeDiscountUsd = appliedPromo
    ? validatePromoCode(appliedPromo.code, subtotalUsd).discountUsd
    : 0;

  const discountedSubtotal = Math.max(0, subtotalUsd - activeDiscountUsd);
  const qualifiesFreeShipping = discountedSubtotal >= FREE_SHIPPING_THRESHOLD_USD;
  const remainingForFreeShipping = Math.max(
    0,
    FREE_SHIPPING_THRESHOLD_USD - discountedSubtotal
  );
  const shippingUsd = items.length === 0 || qualifiesFreeShipping ? 0 : 25;
  const totalUsd = discountedSubtotal + shippingUsd;
  const progressPct = Math.min(
    100,
    (discountedSubtotal / FREE_SHIPPING_THRESHOLD_USD) * 100
  );

  const handlePromoSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const res = validatePromoCode(promoInput, subtotalUsd);
    if (res.valid) {
      onApplyPromo({ code: res.code, discountUsd: res.discountUsd });
      setPromoFeedback({ type: 'ok', text: res.message });
      setPromoInput('');
    } else {
      setPromoFeedback({ type: 'err', text: res.message });
    }
  };

  if (!isOpen) return null;

  const cartIds = new Set(items.map((i) => i.productId));
  const suggested = upsellProducts.find((p) => !cartIds.has(p.id));
  const totalPieces = items.reduce((s, i) => s + i.quantity, 0);

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-label="Shopping bag"
    >
      <div
        className="fixed inset-0 bg-espresso/45 backdrop-blur-[2px]"
        onClick={onClose}
      />

      <aside className="relative z-10 w-full max-w-[460px] bg-ivory h-full flex flex-col border-l border-stone-border animate-slideInRight">
        {/* Header */}
        <div className="px-6 py-5 border-b border-stone-border flex items-center justify-between">
          <div className="flex items-baseline gap-2.5">
            <h2 className="font-serif text-[24px] font-normal text-espresso">
              Shopping Bag
            </h2>
            <span className="text-[11px] uppercase tracking-[0.18em] text-stone-muted font-numeric">
              ({totalPieces} {totalPieces === 1 ? 'piece' : 'pieces'})
            </span>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 text-espresso hover:text-brass transition-colors"
            aria-label="Close shopping bag"
          >
            <X className="w-5 h-5 stroke-[1.4]" />
          </button>
        </div>

        {/* Free Shipping Progress */}
        {items.length > 0 && (
          <div className="px-6 py-3 bg-linen border-b border-stone-border">
            <p className="text-[11px] text-espresso/85 tracking-[0.04em] text-center">
              {qualifiesFreeShipping ? (
                <>
                  Complimentary <strong className="font-medium">DHL Express Delivery</strong>{' '}
                  &amp; linen box unlocked.
                </>
              ) : (
                <>
                  Add{' '}
                  <strong className="font-medium font-numeric">
                    {formatMoney(remainingForFreeShipping, currency)}
                  </strong>{' '}
                  more for complimentary express delivery.
                </>
              )}
            </p>
            <div className="mt-2 h-[2px] w-full bg-stone-border overflow-hidden">
              <div
                className="h-full bg-espresso transition-all duration-500 ease-luxury"
                style={{ width: `${progressPct}%` }}
              />
            </div>
          </div>
        )}

        {/* Scrollable Line Items */}
        <div className="flex-1 overflow-y-auto px-6 py-5">
          {items.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center py-12">
              <div className="w-14 h-14 rounded-full bg-parchment flex items-center justify-center mb-5">
                <ShoppingBag className="w-6 h-6 stroke-[1.2] text-stone-muted" />
              </div>
              <p className="font-serif text-[24px] text-espresso">
                Your bag is currently empty
              </p>
              <p className="text-[13px] text-stone-muted font-light mt-2 max-w-[260px] leading-relaxed">
                Explore twenty handcrafted silhouettes from our Automne / Hiver 2026
                Paris collection.
              </p>
              <button
                type="button"
                onClick={onClose}
                className="mt-7 bg-espresso text-ivory px-7 py-3 text-[11px] uppercase tracking-[0.2em] hover:bg-espresso-soft transition-colors"
              >
                Continue Exploring
              </button>
            </div>
          ) : (
            <div className="space-y-6">
              <ul className="divide-y divide-stone-border">
                {items.map((item) => (
                  <li key={item.key} className="py-4 first:pt-0 flex gap-4">
                    <img
                      src={item.image}
                      alt={item.title}
                      className="w-20 h-[100px] object-cover bg-parchment shrink-0"
                    />
                    <div className="flex-1 min-w-0 flex flex-col justify-between">
                      <div>
                        <div className="flex items-start justify-between gap-2">
                          <h3 className="font-serif text-[18px] leading-snug text-espresso truncate">
                            {item.title}
                          </h3>
                          <button
                            type="button"
                            onClick={() => onRemoveItem(item.key)}
                            className="p-1 -mr-1 text-stone-soft hover:text-espresso transition-colors"
                            aria-label={`Remove ${item.title}`}
                          >
                            <Trash2 className="w-3.5 h-3.5 stroke-[1.4]" />
                          </button>
                        </div>

                        <div className="flex items-center gap-1.5 mt-1">
                          <span
                            className="w-2.5 h-2.5 rounded-full border border-espresso/15"
                            style={{ backgroundColor: item.variant.colorHex }}
                          />
                          <span className="text-[11.5px] text-stone-muted">
                            {item.variant.colorName}
                          </span>
                          <span className="text-[10px] text-stone-soft">
                            · {item.variant.sku}
                          </span>
                        </div>

                        {item.monogram && (
                          <div className="inline-flex items-center gap-1 mt-1.5 px-2 py-0.5 bg-linen border border-stone-border text-[10px] uppercase tracking-[0.16em] text-brass-dark">
                            <Sparkles className="w-2.5 h-2.5" />
                            <span>Monogram: {item.monogram}</span>
                          </div>
                        )}
                      </div>

                      <div className="flex items-center justify-between mt-3">
                        <div className="inline-flex items-center border border-stone-border">
                          <button
                            type="button"
                            onClick={() => onUpdateQty(item.key, item.quantity - 1)}
                            className="px-2 py-1 text-espresso/75 hover:text-espresso"
                            aria-label="Decrease quantity"
                          >
                            <Minus className="w-3 h-3" />
                          </button>
                          <span className="w-7 text-center text-[12px] font-numeric">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              onUpdateQty(
                                item.key,
                                Math.min(item.variant.inventoryQty, item.quantity + 1)
                              )
                            }
                            className="px-2 py-1 text-espresso/75 hover:text-espresso"
                            aria-label="Increase quantity"
                          >
                            <Plus className="w-3 h-3" />
                          </button>
                        </div>
                        <span className="text-[13.5px] text-espresso font-numeric">
                          {formatMoney(item.variant.price * item.quantity, currency)}
                        </span>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>

              {/* Gift Wrap & Order Note */}
              <div className="p-4 bg-linen border border-stone-border space-y-3">
                <label className="flex items-center justify-between cursor-pointer">
                  <span className="flex items-center gap-2 text-[11px] uppercase tracking-[0.16em] text-espresso">
                    <Gift className="w-3.5 h-3.5 text-brass stroke-[1.5]" />
                    Signature Ribbon &amp; Gift Card
                  </span>
                  <div className="flex items-center gap-2">
                    <span className="text-[10.5px] text-stone-muted">Complimentary</span>
                    <input
                      type="checkbox"
                      checked={giftWrap}
                      onChange={(e) => onToggleGiftWrap(e.target.checked)}
                      className="w-4 h-4 accent-espresso cursor-pointer"
                    />
                  </div>
                </label>

                {giftWrap && (
                  <textarea
                    rows={2}
                    maxLength={180}
                    value={giftNote}
                    onChange={(e) => onChangeGiftNote(e.target.value)}
                    placeholder="Write a personal message to be letterpress-printed on ivory cotton card…"
                    className="w-full bg-ivory border border-stone-border p-2.5 text-[12px] text-espresso placeholder:text-stone-soft resize-none"
                  />
                )}
              </div>

              {/* Privilege / Promo Code */}
              <div>
                <form onSubmit={handlePromoSubmit} className="flex gap-2">
                  <div className="relative flex-1">
                    <Tag className="w-3.5 h-3.5 text-stone-soft absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={promoInput}
                      onChange={(e) => setPromoInput(e.target.value)}
                      placeholder="Privilege code (try SOREL10)"
                      className="w-full pl-9 pr-3 py-2.5 bg-ivory border border-stone-border text-[12px] uppercase tracking-[0.12em] placeholder:normal-case placeholder:tracking-normal placeholder:text-stone-soft"
                    />
                  </div>
                  <button
                    type="submit"
                    className="px-4 border border-espresso text-[10.5px] uppercase tracking-[0.18em] text-espresso hover:bg-espresso hover:text-ivory transition-colors"
                  >
                    Apply
                  </button>
                </form>

                {appliedPromo && (
                  <div className="mt-2 flex items-center justify-between text-[11.5px] text-brass-dark">
                    <span>
                      Code <strong className="tracking-wider">{appliedPromo.code}</strong>{' '}
                      applied (−{formatMoney(activeDiscountUsd, currency)})
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        onApplyPromo(null);
                        setPromoFeedback(null);
                      }}
                      className="underline text-stone-muted hover:text-espresso"
                    >
                      Remove
                    </button>
                  </div>
                )}

                {!appliedPromo && promoFeedback && (
                  <p
                    className={`mt-1.5 text-[11px] ${
                      promoFeedback.type === 'err' ? 'text-red-800' : 'text-brass-dark'
                    }`}
                  >
                    {promoFeedback.text}
                  </p>
                )}
              </div>

              {/* Curated Upsell */}
              {suggested && (
                <div className="pt-4 border-t border-stone-border">
                  <p className="text-[10px] uppercase tracking-[0.2em] text-stone-muted mb-3">
                    Complete the Ensemble
                  </p>
                  <div className="flex items-center gap-3.5 p-3 bg-linen border border-stone-border/80">
                    <img
                      src={suggested.images[0].src}
                      alt={suggested.title}
                      className="w-14 h-[70px] object-cover bg-parchment shrink-0"
                    />
                    <div className="flex-1 min-w-0">
                      <p className="font-serif text-[16px] text-espresso truncate">
                        {suggested.title}
                      </p>
                      <p className="text-[11.5px] text-stone-muted font-numeric">
                        {formatMoney(suggested.price, currency)} ·{' '}
                        {suggested.variants[0].colorName}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => onQuickAdd(suggested, suggested.variants[0])}
                      className="px-3 py-1.5 border border-espresso text-[10px] uppercase tracking-[0.18em] text-espresso hover:bg-espresso hover:text-ivory transition-colors shrink-0"
                    >
                      + Add
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Sticky Checkout Footer */}
        {items.length > 0 && (
          <div className="border-t border-stone-border bg-linen/90 px-6 py-5 space-y-4">
            <div className="space-y-1.5 text-[12.5px]">
              <div className="flex justify-between text-stone-muted">
                <span>Subtotal</span>
                <span className="font-numeric text-espresso">
                  {formatMoney(subtotalUsd, currency)}
                </span>
              </div>
              {activeDiscountUsd > 0 && (
                <div className="flex justify-between text-brass-dark">
                  <span>Privilege ({appliedPromo?.code})</span>
                  <span className="font-numeric">
                    −{formatMoney(activeDiscountUsd, currency)}
                  </span>
                </div>
              )}
              <div className="flex justify-between text-stone-muted">
                <span>Insured Express Shipping</span>
                <span className="font-numeric text-espresso">
                  {shippingUsd === 0 ? 'Complimentary' : formatMoney(shippingUsd, currency)}
                </span>
              </div>
              <div className="pt-2.5 mt-2 border-t border-stone-border flex justify-between items-baseline">
                <span className="text-[11px] uppercase tracking-[0.2em] text-espresso font-medium">
                  Estimated Total
                </span>
                <span className="font-serif text-[23px] text-espresso font-numeric">
                  {formatMoney(totalUsd, currency)}
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={onProceedToCheckout}
              className="w-full h-12 bg-espresso text-ivory text-[11px] uppercase tracking-[0.22em] hover:bg-espresso-soft transition-colors flex items-center justify-center gap-2.5"
            >
              <span>Proceed to Checkout</span>
              <ArrowRight className="w-3.5 h-3.5 stroke-[1.6]" />
            </button>

            <p className="flex items-center justify-center gap-1.5 text-[10.5px] text-stone-muted">
              <Lock className="w-3 h-3 stroke-[1.5]" />
              <span>Encrypted Shopify checkout · Duties &amp; taxes included</span>
            </p>
          </div>
        )}
      </aside>
    </div>
  );
};
