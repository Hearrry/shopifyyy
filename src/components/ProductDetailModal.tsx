import React, { useEffect, useState } from 'react';
import {
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Heart,
  Minus,
  Plus,
  Ruler,
  ShieldCheck,
  Sparkles,
  Star,
  Truck,
  X,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { CurrencyCode, Product, ProductVariant } from '../types/shopify';
import { formatMoney } from '../lib/shopify';

interface ProductDetailModalProps {
  product: Product | null;
  initialVariantId?: string;
  allProducts: Product[];
  currency: CurrencyCode;
  isWishlisted: boolean;
  onClose: () => void;
  onToggleWishlist: (productId: string) => void;
  onAddToCart: (
    product: Product,
    variant: ProductVariant,
    quantity: number,
    monogram?: string
  ) => void;
  onExpressCheckout: (
    product: Product,
    variant: ProductVariant,
    quantity: number,
    monogram?: string
  ) => void;
  onSelectProduct: (product: Product) => void;
}

type AccordionKey = 'description' | 'dimensions' | 'care' | 'shipping' | 'reviews';

export const ProductDetailModal: React.FC<ProductDetailModalProps> = ({
  product,
  initialVariantId,
  allProducts,
  currency,
  isWishlisted,
  onClose,
  onToggleWishlist,
  onAddToCart,
  onExpressCheckout,
  onSelectProduct,
}) => {
  const [selectedVariantId, setSelectedVariantId] = useState<string>('');
  const [activeImgIdx, setActiveImgIdx] = useState(0);
  const [zoomed, setZoomed] = useState(false);
  const [quantity, setQuantity] = useState(1);
  const [enableMonogram, setEnableMonogram] = useState(false);
  const [monogram, setMonogram] = useState('');
  const [openAccordion, setOpenAccordion] = useState<AccordionKey | null>('description');
  const [addedFeedback, setAddedFeedback] = useState(false);

  useEffect(() => {
    if (!product) return;
    setSelectedVariantId(initialVariantId || product.variants[0].id);
    setActiveImgIdx(0);
    setZoomed(false);
    setQuantity(1);
    setEnableMonogram(false);
    setMonogram('');
    setOpenAccordion('description');
    setAddedFeedback(false);
  }, [product, initialVariantId]);

  useEffect(() => {
    if (!product) return;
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
  }, [product, onClose]);

  if (!product) return null;

  const activeVariant =
    product.variants.find((v) => v.id === selectedVariantId) ?? product.variants[0];
  const currentIndex = allProducts.findIndex((p) => p.id === product.id);
  const prevProduct =
    allProducts[(currentIndex - 1 + allProducts.length) % allProducts.length];
  const nextProduct = allProducts[(currentIndex + 1) % allProducts.length];

  const recommendations = allProducts
    .filter((p) => p.id !== product.id)
    .sort((a, b) => {
      const sameA = a.category === product.category ? 0 : 1;
      const sameB = b.category === product.category ? 0 : 1;
      return sameA - sameB || a.featuredRank - b.featuredRank;
    })
    .slice(0, 3);

  const cleanMonogram = enableMonogram ? monogram.trim().toUpperCase().slice(0, 3) : undefined;
  const installment = formatMoney(activeVariant.price / 4, currency);
  const hasDiscount = Boolean(
    activeVariant.compareAtPrice && activeVariant.compareAtPrice > activeVariant.price
  );

  const handleAdd = () => {
    onAddToCart(product, activeVariant, quantity, cleanMonogram);
    setAddedFeedback(true);
    window.setTimeout(() => setAddedFeedback(false), 1400);
  };

  const toggleAcc = (key: AccordionKey) => {
    setOpenAccordion((curr) => (curr === key ? null : key));
  };

  const activeImage = product.images[activeImgIdx] ?? product.images[0];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-0 sm:p-4 lg:p-8"
      role="dialog"
      aria-modal="true"
      aria-labelledby="pdp-title"
    >
      <div
        className="fixed inset-0 bg-espresso/55 backdrop-blur-[3px]"
        onClick={onClose}
      />

      <div className="relative z-10 w-full max-w-[1160px] h-full sm:h-auto sm:max-h-[92vh] bg-ivory overflow-y-auto border-0 sm:border border-stone-border animate-scaleIn">
        {/* Top Modal Control Bar */}
        <div className="sticky top-0 z-20 bg-ivory/95 backdrop-blur-md border-b border-stone-border px-5 sm:px-8 min-h-[52px] py-3 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2 text-[10.5px] uppercase tracking-[0.18em] text-stone-muted truncate">
            <span>Collection</span>
            <span>/</span>
            <span>{product.category}</span>
            <span className="hidden sm:inline">/</span>
            <span className="hidden sm:inline text-espresso truncate">{product.title}</span>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <div className="hidden sm:flex items-center border border-stone-border divide-x divide-stone-border mr-2">
              <button
                type="button"
                onClick={() => onSelectProduct(prevProduct)}
                className="p-1.5 text-espresso/75 hover:text-espresso hover:bg-linen transition-colors"
                title={`Previous: ${prevProduct.title}`}
                aria-label="Previous bag"
              >
                <ChevronLeft className="w-4 h-4 stroke-[1.5]" />
              </button>
              <span className="px-2.5 text-[10px] tracking-[0.15em] font-numeric text-stone-muted">
                {String(product.index).padStart(2, '0')} / {allProducts.length}
              </span>
              <button
                type="button"
                onClick={() => onSelectProduct(nextProduct)}
                className="p-1.5 text-espresso/75 hover:text-espresso hover:bg-linen transition-colors"
                title={`Next: ${nextProduct.title}`}
                aria-label="Next bag"
              >
                <ChevronRight className="w-4 h-4 stroke-[1.5]" />
              </button>
            </div>

            <button
              type="button"
              onClick={onClose}
              className="p-1.5 text-espresso hover:text-brass transition-colors"
              aria-label="Close product view"
            >
              <X className="w-5 h-5 stroke-[1.5]" />
            </button>
          </div>
        </div>

        {/* Main 2-Column PDP Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12">
          {/* Left Gallery */}
          <div className="lg:col-span-6 p-5 sm:p-8 lg:pr-6 bg-ivory">
            <div
              onClick={() => setZoomed((z) => !z)}
              className={`relative aspect-[4/5] w-full bg-parchment overflow-hidden select-none ${
                zoomed ? 'cursor-zoom-out' : 'cursor-zoom-in'
              }`}
            >
              <img
                src={activeImage.src}
                alt={activeImage.alt}
                className={`w-full h-full object-cover transition-transform duration-700 ease-luxury ${
                  zoomed ? 'scale-150' : 'scale-100'
                }`}
              />
              {product.badge && (
                <span className="absolute top-3.5 left-3.5 bg-ivory/90 text-espresso text-[9.5px] uppercase tracking-[0.2em] px-3 py-1 border border-stone-border">
                  {product.badge}
                </span>
              )}
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setZoomed((z) => !z);
                }}
                aria-label={zoomed ? 'Zoom out' : 'Zoom in'}
                className="absolute bottom-3.5 right-3.5 bg-ivory/90 text-espresso p-2 border border-stone-border hover:bg-espresso hover:text-ivory transition-colors"
              >
                {zoomed ? (
                  <ZoomOut className="w-4 h-4 stroke-[1.5]" />
                ) : (
                  <ZoomIn className="w-4 h-4 stroke-[1.5]" />
                )}
              </button>
            </div>

            {product.images.length > 1 && (
              <div className="mt-3.5 flex items-center gap-3">
                {product.images.map((img, i) => (
                  <button
                    key={img.src}
                    type="button"
                    onClick={() => {
                      setActiveImgIdx(i);
                      setZoomed(false);
                    }}
                    className={`relative w-20 aspect-[4/5] bg-parchment overflow-hidden border transition-all ${
                      activeImgIdx === i
                        ? 'border-espresso ring-1 ring-espresso'
                        : 'border-stone-border opacity-70 hover:opacity-100'
                    }`}
                  >
                    <img
                      src={img.src}
                      alt={img.label || img.alt}
                      className="w-full h-full object-cover"
                    />
                  </button>
                ))}
              </div>
            )}

            {/* Quick provenance footer caption */}
            <div className="mt-5 pt-4 border-t border-stone-border flex items-center justify-between text-[11px] text-stone-muted">
              <span>Ref. {activeVariant.sku}</span>
              <span>Crafted in Europe · Ships from Paris</span>
            </div>
          </div>

          {/* Right Product Info */}
          <div className="lg:col-span-6 p-5 sm:p-8 lg:pl-8 lg:border-l border-stone-border flex flex-col">
            <div className="flex items-center justify-between gap-2 mb-2">
              <span className="text-[10.5px] uppercase tracking-[0.22em] text-brass">
                {product.vendor} · No. {String(product.index).padStart(2, '0')}
              </span>
              <button
                type="button"
                onClick={() => setOpenAccordion('reviews')}
                className="flex items-center gap-1.5 text-[11.5px] text-stone-muted hover:text-espresso transition-colors font-numeric"
              >
                <Star className="w-3.5 h-3.5 fill-brass text-brass" />
                <span className="text-espresso font-medium">{product.rating.toFixed(1)}</span>
                <span>({product.reviewCount} notes)</span>
              </button>
            </div>

            <h2
              id="pdp-title"
              className="font-serif font-light text-[34px] sm:text-[40px] leading-[1.05] text-espresso"
            >
              {product.title}
            </h2>
            <p className="text-[13.5px] text-stone-muted font-light mt-1.5">
              {product.subtitle}
            </p>

            {/* Price & Shop Pay installments */}
            <div className="mt-5 pb-5 border-b border-stone-border">
              <div className="flex items-baseline gap-3 font-numeric">
                <span className="text-[22px] text-espresso font-normal">
                  {formatMoney(activeVariant.price, currency)}
                </span>
                {hasDiscount && activeVariant.compareAtPrice && (
                  <>
                    <span className="text-[15px] text-stone-soft line-through">
                      {formatMoney(activeVariant.compareAtPrice, currency)}
                    </span>
                    <span className="text-[10px] uppercase tracking-[0.16em] text-brass font-medium">
                      Save{' '}
                      {formatMoney(
                        activeVariant.compareAtPrice - activeVariant.price,
                        currency
                      )}
                    </span>
                  </>
                )}
              </div>
              <p className="text-[11.5px] text-stone-muted font-light mt-1.5">
                Duties &amp; taxes included · Or 4 interest-free payments of{' '}
                <span className="text-espresso font-numeric">{installment}</span> with{' '}
                <span className="font-medium text-espresso">Shop Pay</span>
              </p>
            </div>

            {/* Variant Swatch Selector */}
            <div className="mt-5">
              <div className="flex items-center justify-between text-[11px] uppercase tracking-[0.18em]">
                <span className="text-stone-muted">
                  Colorway:{' '}
                  <strong className="text-espresso font-medium">
                    {activeVariant.colorName}
                  </strong>
                </span>
                <span className="text-[10.5px] normal-case tracking-normal text-stone-muted font-numeric">
                  {activeVariant.inventoryQty <= 3 ? (
                    <span className="text-brass-dark font-medium">
                      Only {activeVariant.inventoryQty} remaining in atelier
                    </span>
                  ) : (
                    `In stock · ${activeVariant.inventoryQty} available`
                  )}
                </span>
              </div>

              <div className="mt-3 flex items-center gap-3">
                {product.variants.map((variant) => {
                  const selected = variant.id === activeVariant.id;
                  return (
                    <button
                      key={variant.id}
                      type="button"
                      onClick={() => setSelectedVariantId(variant.id)}
                      className={`group flex items-center gap-2.5 px-3 py-2 border text-left transition-all ${
                        selected
                          ? 'border-espresso bg-linen'
                          : 'border-stone-border hover:border-espresso/45'
                      }`}
                    >
                      <span
                        className="w-4 h-4 rounded-full border border-espresso/15 shrink-0"
                        style={{ backgroundColor: variant.colorHex }}
                      />
                      <span className="text-[11.5px] text-espresso whitespace-nowrap">
                        {variant.colorName}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Complimentary Monogramming */}
            <div className="mt-5 p-3.5 bg-linen border border-stone-border">
              <label className="flex items-center justify-between cursor-pointer select-none">
                <span className="flex items-center gap-2 text-[11.5px] uppercase tracking-[0.16em] text-espresso">
                  <Sparkles className="w-3.5 h-3.5 text-brass stroke-[1.5]" />
                  Add Complimentary Monogram
                </span>
                <div className="flex items-center gap-2">
                  <span className="text-[10.5px] text-stone-muted">Free</span>
                  <input
                    type="checkbox"
                    checked={enableMonogram}
                    onChange={(e) => setEnableMonogram(e.target.checked)}
                    className="w-4 h-4 accent-espresso cursor-pointer"
                  />
                </div>
              </label>

              {enableMonogram && (
                <div className="mt-3 pt-3 border-t border-stone-border flex items-center gap-3">
                  <input
                    type="text"
                    maxLength={3}
                    value={monogram}
                    onChange={(e) =>
                      setMonogram(e.target.value.replace(/[^a-zA-Z]/g, '').toUpperCase())
                    }
                    placeholder="E.G. C.S"
                    className="w-28 bg-ivory border border-stone-border px-3 py-1.5 text-[12px] tracking-[0.26em] uppercase text-center font-serif"
                  />
                  <p className="text-[11px] text-stone-muted font-light leading-snug">
                    Up to 3 letters blind-debossed inside the leather tag in Paris.
                  </p>
                </div>
              )}
            </div>

            {/* Quantity + Actions */}
            <div className="mt-6 space-y-2.5">
              <div className="flex items-stretch gap-2.5">
                <div className="flex items-center border border-stone-border bg-ivory">
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    className="px-3 h-12 text-espresso/75 hover:text-espresso transition-colors"
                    aria-label="Decrease quantity"
                  >
                    <Minus className="w-3.5 h-3.5" />
                  </button>
                  <span className="w-8 text-center text-[13px] font-numeric">
                    {quantity}
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      setQuantity((q) => Math.min(activeVariant.inventoryQty, q + 1))
                    }
                    className="px-3 h-12 text-espresso/75 hover:text-espresso transition-colors"
                    aria-label="Increase quantity"
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                </div>

                <button
                  type="button"
                  onClick={handleAdd}
                  className="flex-1 h-12 bg-espresso text-ivory text-[11px] uppercase tracking-[0.2em] hover:bg-espresso-soft transition-colors flex items-center justify-center gap-2 font-numeric"
                >
                  {addedFeedback ? (
                    <>
                      <Check className="w-4 h-4 stroke-[1.8]" />
                      <span>Added to Shopping Bag</span>
                    </>
                  ) : (
                    <span>
                      Add to Bag — {formatMoney(activeVariant.price * quantity, currency)}
                    </span>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => onToggleWishlist(product.id)}
                  aria-label={isWishlisted ? 'Remove from saved' : 'Save piece'}
                  className={`w-12 h-12 border flex items-center justify-center transition-colors ${
                    isWishlisted
                      ? 'border-espresso bg-linen text-espresso'
                      : 'border-stone-border text-espresso/75 hover:border-espresso hover:text-espresso'
                  }`}
                >
                  <Heart
                    className={`w-4 h-4 stroke-[1.5] ${isWishlisted ? 'fill-espresso' : ''}`}
                  />
                </button>
              </div>

              <button
                type="button"
                onClick={() =>
                  onExpressCheckout(product, activeVariant, quantity, cleanMonogram)
                }
                className="w-full h-11 border border-espresso text-espresso text-[11px] uppercase tracking-[0.2em] hover:bg-linen transition-colors"
              >
                Buy Now · Express Checkout
              </button>
            </div>

            {/* Editorial Accordions */}
            <div className="mt-7 border-t border-stone-border divide-y divide-stone-border">
              {/* Description */}
              <div>
                <button
                  type="button"
                  onClick={() => toggleAcc('description')}
                  className="w-full py-3.5 flex items-center justify-between text-[11px] uppercase tracking-[0.2em] text-espresso"
                >
                  <span>Description &amp; Provenance</span>
                  <ChevronDown
                    className={`w-4 h-4 stroke-[1.4] transition-transform ${
                      openAccordion === 'description' ? 'rotate-180' : ''
                    }`}
                  />
                </button>
                {openAccordion === 'description' && (
                  <div className="pb-4 space-y-3 text-[13px] text-stone-muted font-light leading-[1.75]">
                    <p>{product.description}</p>
                    <ul className="space-y-1 text-[12px] pt-1">
                      <li>
                        <strong className="font-medium text-espresso">Material:</strong>{' '}
                        {product.leatherOrigin}
                      </li>
                      <li>
                        <strong className="font-medium text-espresso">Hardware:</strong>{' '}
                        {product.hardware}
                      </li>
                      <li>
                        <strong className="font-medium text-espresso">Interior:</strong>{' '}
                        {product.lining}
                      </li>
                    </ul>
                  </div>
                )}
              </div>

              {/* Dimensions */}
              <div>
                <button
                  type="button"
                  onClick={() => toggleAcc('dimensions')}
                  className="w-full py-3.5 flex items-center justify-between text-[11px] uppercase tracking-[0.2em] text-espresso"
                >
                  <span className="flex items-center gap-2">
                    <Ruler className="w-3.5 h-3.5 stroke-[1.4] text-brass" />
                    Dimensions &amp; Capacity
                  </span>
                  <ChevronDown
                    className={`w-4 h-4 stroke-[1.4] transition-transform ${
                      openAccordion === 'dimensions' ? 'rotate-180' : ''
                    }`}
                  />
                </button>
                {openAccordion === 'dimensions' && (
                  <div className="pb-4 text-[12.5px] text-stone-muted font-light space-y-3">
                    <div className="grid grid-cols-2 gap-2.5 bg-linen p-3 border border-stone-border/70 font-numeric">
                      <div>
                        <span className="text-[10px] uppercase tracking-[0.16em] block text-stone-soft">
                          W × H × D
                        </span>
                        <span className="text-espresso">
                          {product.dimensions.widthCm} × {product.dimensions.heightCm} ×{' '}
                          {product.dimensions.depthCm} cm
                        </span>
                      </div>
                      <div>
                        <span className="text-[10px] uppercase tracking-[0.16em] block text-stone-soft">
                          Weight
                        </span>
                        <span className="text-espresso">{product.dimensions.weightGrams} g</span>
                      </div>
                      <div className="col-span-2">
                        <span className="text-[10px] uppercase tracking-[0.16em] block text-stone-soft">
                          Drop / Strap
                        </span>
                        <span className="text-espresso">
                          {product.dimensions.strapDropCm}
                        </span>
                      </div>
                    </div>
                    <div>
                      <p className="text-[10.5px] uppercase tracking-[0.16em] text-espresso mb-2">
                        Accommodates
                      </p>
                      <div className="flex flex-wrap gap-1.5">
                        {product.dimensions.fits.map((item) => (
                          <span
                            key={item}
                            className="px-2.5 py-1 text-[11px] bg-ivory border border-stone-border text-espresso"
                          >
                            {item}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Care */}
              <div>
                <button
                  type="button"
                  onClick={() => toggleAcc('care')}
                  className="w-full py-3.5 flex items-center justify-between text-[11px] uppercase tracking-[0.2em] text-espresso"
                >
                  <span className="flex items-center gap-2">
                    <ShieldCheck className="w-3.5 h-3.5 stroke-[1.4] text-brass" />
                    Leather Care &amp; Warranty
                  </span>
                  <ChevronDown
                    className={`w-4 h-4 stroke-[1.4] transition-transform ${
                      openAccordion === 'care' ? 'rotate-180' : ''
                    }`}
                  />
                </button>
                {openAccordion === 'care' && (
                  <ul className="pb-4 space-y-1.5 text-[12.5px] text-stone-muted font-light list-disc pl-4 leading-[1.65]">
                    {product.careInstructions.map((tip) => (
                      <li key={tip}>{tip}</li>
                    ))}
                  </ul>
                )}
              </div>

              {/* Shipping */}
              <div>
                <button
                  type="button"
                  onClick={() => toggleAcc('shipping')}
                  className="w-full py-3.5 flex items-center justify-between text-[11px] uppercase tracking-[0.2em] text-espresso"
                >
                  <span className="flex items-center gap-2">
                    <Truck className="w-3.5 h-3.5 stroke-[1.4] text-brass" />
                    Shipping &amp; 30-Day Returns
                  </span>
                  <ChevronDown
                    className={`w-4 h-4 stroke-[1.4] transition-transform ${
                      openAccordion === 'shipping' ? 'rotate-180' : ''
                    }`}
                  />
                </button>
                {openAccordion === 'shipping' && (
                  <div className="pb-4 text-[12.5px] text-stone-muted font-light space-y-1.5 leading-[1.65]">
                    <p>
                      Complimentary insured DHL Express delivery on orders over $750
                      (2–4 business days worldwide). Delivered in a rigid linen keepsake
                      box with dust bag and certificate of authenticity.
                    </p>
                    <p>
                      Unworn bags may be returned or exchanged within 30 days.
                      Monogrammed pieces are bespoke and final sale.
                    </p>
                  </div>
                )}
              </div>

              {/* Reviews */}
              <div>
                <button
                  type="button"
                  onClick={() => toggleAcc('reviews')}
                  className="w-full py-3.5 flex items-center justify-between text-[11px] uppercase tracking-[0.2em] text-espresso"
                >
                  <span>Client Notes ({product.reviewCount})</span>
                  <ChevronDown
                    className={`w-4 h-4 stroke-[1.4] transition-transform ${
                      openAccordion === 'reviews' ? 'rotate-180' : ''
                    }`}
                  />
                </button>
                {openAccordion === 'reviews' && (
                  <div className="pb-4 space-y-4">
                    {product.reviews.map((rev) => (
                      <div key={rev.id} className="bg-linen p-3.5 border border-stone-border/70">
                        <div className="flex items-center justify-between text-[11px]">
                          <div className="flex items-center gap-1 text-brass">
                            {Array.from({ length: rev.rating }).map((_, idx) => (
                              <Star key={idx} className="w-3 h-3 fill-brass text-brass" />
                            ))}
                          </div>
                          <span className="text-stone-soft">{rev.date}</span>
                        </div>
                        <p className="font-serif text-[16px] text-espresso mt-1.5">
                          “{rev.title}”
                        </p>
                        <p className="text-[12px] text-stone-muted font-light leading-relaxed mt-1">
                          {rev.comment}
                        </p>
                        <p className="text-[10.5px] uppercase tracking-[0.15em] text-espresso/70 mt-2">
                          {rev.author} · {rev.location}{' '}
                          {rev.verified && <span className="text-brass">· Verified Client</span>}
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Complementary Recommendations */}
        <div className="border-t border-stone-border bg-linen/60 p-5 sm:p-8">
          <p className="text-[10.5px] uppercase tracking-[0.22em] text-stone-muted mb-4">
            You May Also Desire
          </p>
          <div className="grid grid-cols-3 gap-3 sm:gap-5">
            {recommendations.map((rec) => (
              <button
                key={rec.id}
                type="button"
                onClick={() => onSelectProduct(rec)}
                className="group text-left bg-ivory border border-stone-border/80 hover:border-espresso/50 transition-colors p-2 sm:p-3"
              >
                <div className="aspect-[4/5] bg-parchment overflow-hidden mb-2.5">
                  <img
                    src={rec.images[0].src}
                    alt={rec.title}
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                </div>
                <p className="font-serif text-[15px] sm:text-[17px] text-espresso truncate group-hover:text-brass transition-colors">
                  {rec.title}
                </p>
                <p className="text-[11.5px] text-stone-muted font-numeric mt-0.5">
                  {formatMoney(rec.price, currency)}
                </p>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
