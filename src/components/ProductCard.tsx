import React, { useState } from 'react';
import { Check, Heart, Plus } from 'lucide-react';
import { CurrencyCode, Product, ProductVariant } from '../types/shopify';
import { formatMoney } from '../lib/shopify';

interface ProductCardProps {
  product: Product;
  currency: CurrencyCode;
  isWishlisted: boolean;
  onToggleWishlist: (productId: string) => void;
  onQuickAdd: (product: Product, variant: ProductVariant) => void;
  onOpenProduct: (product: Product, selectedVariantId?: string) => void;
}

export const ProductCard: React.FC<ProductCardProps> = ({
  product,
  currency,
  isWishlisted,
  onToggleWishlist,
  onQuickAdd,
  onOpenProduct,
}) => {
  const [selectedVariantIdx, setSelectedVariantIdx] = useState(0);
  const [justAdded, setJustAdded] = useState(false);

  const activeVariant = product.variants[selectedVariantIdx] ?? product.variants[0];
  const primaryImage = product.images[0];
  const secondaryImage = product.images[1];

  const handleQuickAdd = (e: React.MouseEvent) => {
    e.stopPropagation();
    onQuickAdd(product, activeVariant);
    setJustAdded(true);
    window.setTimeout(() => setJustAdded(false), 1200);
  };

  const hasDiscount = Boolean(
    activeVariant.compareAtPrice && activeVariant.compareAtPrice > activeVariant.price
  );

  return (
    <article className="group flex flex-col">
      {/* Studio Image Stage (4:5 aspect) */}
      <div
        role="button"
        tabIndex={0}
        onClick={() => onOpenProduct(product, activeVariant.id)}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            onOpenProduct(product, activeVariant.id);
          }
        }}
        className="relative aspect-[4/5] w-full overflow-hidden bg-parchment cursor-pointer select-none"
      >
        <img
          src={primaryImage.src}
          alt={primaryImage.alt}
          loading="lazy"
          className={`w-full h-full object-cover transition-all duration-700 ease-luxury ${
            secondaryImage
              ? 'group-hover:opacity-0 group-hover:scale-[1.03]'
              : 'group-hover:scale-[1.045]'
          }`}
        />

        {secondaryImage && (
          <img
            src={secondaryImage.src}
            alt={secondaryImage.alt}
            loading="lazy"
            className="absolute inset-0 w-full h-full object-cover opacity-0 scale-[1.04] transition-all duration-700 ease-luxury group-hover:opacity-100 group-hover:scale-100"
          />
        )}

        {/* Quiet Top-Left Tag */}
        {(product.badge || hasDiscount) && (
          <div className="absolute top-3 left-3 z-10 flex items-center gap-1.5">
            {hasDiscount ? (
              <span className="bg-espresso text-ivory text-[9.5px] uppercase tracking-[0.18em] px-2.5 py-1">
                Archive Offer
              </span>
            ) : (
              product.badge && (
                <span className="bg-ivory/90 backdrop-blur-[2px] text-espresso text-[9.5px] uppercase tracking-[0.18em] px-2.5 py-1 border border-stone-border/80">
                  {product.badge}
                </span>
              )
            )}
          </div>
        )}

        {/* Wishlist Heart */}
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onToggleWishlist(product.id);
          }}
          aria-label={isWishlisted ? `Remove ${product.title} from saved` : `Save ${product.title}`}
          className={`absolute top-2.5 right-2.5 z-10 w-8 h-8 flex items-center justify-center rounded-full transition-all duration-300 ${
            isWishlisted
              ? 'bg-ivory text-espresso opacity-100'
              : 'bg-ivory/80 text-espresso/75 opacity-0 group-hover:opacity-100 focus:opacity-100 hover:bg-ivory hover:text-espresso'
          }`}
        >
          <Heart
            className={`w-[15px] h-[15px] stroke-[1.5] ${
              isWishlisted ? 'fill-espresso text-espresso' : ''
            }`}
          />
        </button>

        {/* Bottom Slide-Up Quick Add Bar */}
        <div className="absolute inset-x-0 bottom-0 z-10 p-2.5 translate-y-2 opacity-0 transition-all duration-300 ease-luxury group-hover:translate-y-0 group-hover:opacity-100 focus-within:translate-y-0 focus-within:opacity-100 hidden sm:block">
          <button
            type="button"
            onClick={handleQuickAdd}
            className={`w-full py-2.5 text-[10.5px] uppercase tracking-[0.2em] flex items-center justify-center gap-1.5 transition-colors duration-200 border ${
              justAdded
                ? 'bg-espresso text-ivory border-espresso'
                : 'bg-ivory/95 backdrop-blur-sm text-espresso border-stone-border hover:bg-espresso hover:text-ivory hover:border-espresso'
            }`}
          >
            {justAdded ? (
              <>
                <Check className="w-3.5 h-3.5 stroke-[1.7]" />
                <span>Added to Bag</span>
              </>
            ) : (
              <>
                <Plus className="w-3.5 h-3.5 stroke-[1.6]" />
                <span>Quick Add · {activeVariant.colorName}</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Product Metadata */}
      <div className="pt-3.5 pb-1 flex flex-col flex-1 justify-between">
        <div>
          <div className="flex items-start justify-between gap-2">
            <button
              type="button"
              onClick={() => onOpenProduct(product, activeVariant.id)}
              className="text-left font-serif text-[19px] sm:text-[20px] leading-[1.2] text-espresso hover:text-brass transition-colors"
            >
              {product.title}
            </button>
            <div className="text-right shrink-0 font-numeric pt-0.5">
              {hasDiscount && activeVariant.compareAtPrice && (
                <span className="text-[11.5px] text-stone-soft line-through mr-1.5">
                  {formatMoney(activeVariant.compareAtPrice, currency)}
                </span>
              )}
              <span className="text-[13px] sm:text-[13.5px] text-espresso font-normal">
                {formatMoney(activeVariant.price, currency)}
              </span>
            </div>
          </div>

          <p className="text-[12px] text-stone-muted font-light mt-1 line-clamp-1">
            {product.category} · {activeVariant.colorName}
          </p>
        </div>

        {/* Swatches + Mobile Quick Add */}
        <div className="mt-3 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2" role="group" aria-label="Color variants">
            {product.variants.map((variant, idx) => {
              const selected = idx === selectedVariantIdx;
              const isLight =
                variant.colorHex.toLowerCase() === '#e8e1d5' ||
                variant.colorHex.toLowerCase() === '#eae4d7' ||
                variant.colorHex.toLowerCase() === '#ece6dc' ||
                variant.colorHex.toLowerCase() === '#ede8de' ||
                variant.colorHex.toLowerCase() === '#ece8e1' ||
                variant.colorHex.toLowerCase() === '#e5ddd1' ||
                variant.colorHex.toLowerCase() === '#e9e2d6';
              return (
                <button
                  key={variant.id}
                  type="button"
                  onClick={() => setSelectedVariantIdx(idx)}
                  title={variant.colorName}
                  aria-label={`Select ${variant.colorName}`}
                  aria-pressed={selected}
                  className={`w-3.5 h-3.5 rounded-full transition-transform duration-200 ${
                    selected
                      ? 'ring-1 ring-espresso ring-offset-2 ring-offset-ivory scale-105'
                      : 'hover:scale-110'
                  } ${isLight ? 'border border-stone-border' : ''}`}
                  style={{ backgroundColor: variant.colorHex }}
                />
              );
            })}
            <span className="text-[10.5px] text-stone-soft ml-0.5 font-numeric">
              {String(product.index).padStart(2, '0')}
            </span>
          </div>

          <button
            type="button"
            onClick={handleQuickAdd}
            className="sm:hidden text-[10px] uppercase tracking-[0.16em] text-espresso border-b border-espresso/50 pb-0.5"
          >
            {justAdded ? 'Added' : '+ Add'}
          </button>
        </div>
      </div>
    </article>
  );
};
