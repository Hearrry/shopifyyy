import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  LayoutGrid,
  Grid3X3,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import { PRODUCTS } from './data/products';
import {
  BagCategory,
  CartItem,
  CurrencyCode,
  MaterialFilter,
  OrderRecord,
  Product,
  ProductVariant,
  SortOption,
} from './types/shopify';
import { Header } from './components/Header';
import { Hero } from './components/Hero';
import {
  AtelierSection,
  CollectionStrip,
  MaisonServicesStrip,
  NocturneBanner,
} from './components/EditorialSections';
import { ProductCard } from './components/ProductCard';
import { ProductDetailModal } from './components/ProductDetailModal';
import { CartDrawer } from './components/CartDrawer';
import { CheckoutModal } from './components/CheckoutModal';
import { SearchModal, Toast, WishlistDrawer } from './components/Overlays';
import { Footer } from './components/Footer';

const STORAGE_CART = 'maison_sorel_cart_v1';
const STORAGE_WISHLIST = 'maison_sorel_wishlist_v1';
const STORAGE_CURRENCY = 'maison_sorel_currency_v1';

const CATEGORIES: BagCategory[] = [
  'All',
  'Totes',
  'Shoulder',
  'Top Handle',
  'Crossbody',
  'Evening & Mini',
];

const MATERIALS: MaterialFilter[] = [
  'All',
  'Smooth Calfskin',
  'Pebbled & Grained',
  'Suede & Woven',
  'Croc-Embossed',
  'Silk & Metallic',
];

type PriceTier = 'all' | 'under-1000' | '1000-1500' | 'over-1500';

function readStorage<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

export function App() {
  // Storefront state
  const [currency, setCurrency] = useState<CurrencyCode>(() =>
    readStorage<CurrencyCode>(STORAGE_CURRENCY, 'USD')
  );
  const [cart, setCart] = useState<CartItem[]>(() =>
    readStorage<CartItem[]>(STORAGE_CART, [])
  );
  const [wishlistIds, setWishlistIds] = useState<string[]>(() =>
    readStorage<string[]>(STORAGE_WISHLIST, [])
  );

  // Filters & sorting
  const [activeCategory, setActiveCategory] = useState<BagCategory>('All');
  const [materialFilter, setMaterialFilter] = useState<MaterialFilter>('All');
  const [priceTier, setPriceTier] = useState<PriceTier>('all');
  const [onlyNew, setOnlyNew] = useState(false);
  const [sortBy, setSortBy] = useState<SortOption>('featured');
  const [gridCols, setGridCols] = useState<3 | 4>(4);
  const [filtersOpen, setFiltersOpen] = useState(false);

  // Cart meta
  const [giftWrap, setGiftWrap] = useState(false);
  const [giftNote, setGiftNote] = useState('');
  const [appliedPromo, setAppliedPromo] = useState<{
    code: string;
    discountUsd: number;
  } | null>(null);

  // Overlays
  const [cartOpen, setCartOpen] = useState(false);
  const [wishlistOpen, setWishlistOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<{
    product: Product;
    variantId?: string;
  } | null>(null);

  // Toast
  const [toast, setToast] = useState<{
    message: string;
    actionLabel?: string;
    onAction?: () => void;
  } | null>(null);

  // Persist localStorage
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_CART, JSON.stringify(cart));
    } catch {
      /* ignore quota errors */
    }
  }, [cart]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_WISHLIST, JSON.stringify(wishlistIds));
    } catch {
      /* ignore */
    }
  }, [wishlistIds]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_CURRENCY, JSON.stringify(currency));
    } catch {
      /* ignore */
    }
  }, [currency]);

  // URL hash product deep-linking (#product/handle)
  useEffect(() => {
    const syncFromHash = () => {
      const hash = window.location.hash;
      if (hash.startsWith('#product/')) {
        const handle = hash.replace('#product/', '').trim();
        const found = PRODUCTS.find((p) => p.handle === handle);
        if (found) setSelectedProduct({ product: found });
      }
    };
    syncFromHash();
    window.addEventListener('hashchange', syncFromHash);
    return () => window.removeEventListener('hashchange', syncFromHash);
  }, []);

  const showToast = useCallback(
    (message: string, actionLabel?: string, onAction?: () => void) => {
      setToast({ message, actionLabel, onAction });
    },
    []
  );

  useEffect(() => {
    if (!toast) return;
    const t = window.setTimeout(() => setToast(null), 3200);
    return () => window.clearTimeout(t);
  }, [toast]);

  const openProduct = useCallback((product: Product, variantId?: string) => {
    setSelectedProduct({ product, variantId });
    window.history.replaceState(null, '', `#product/${product.handle}`);
  }, []);

  const closeProduct = useCallback(() => {
    setSelectedProduct(null);
    if (window.location.hash.startsWith('#product/')) {
      window.history.replaceState(null, '', window.location.pathname);
    }
  }, []);

  const scrollToCatalog = useCallback(() => {
    const el = document.getElementById('catalog');
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, []);

  const handleSelectCategory = useCallback(
    (cat: BagCategory, shouldScroll = false) => {
      setActiveCategory(cat);
      setOnlyNew(false);
      if (shouldScroll) {
        window.requestAnimationFrame(scrollToCatalog);
      }
    },
    [scrollToCatalog]
  );

  const handleFilterNewArrivals = useCallback(() => {
    setActiveCategory('All');
    setMaterialFilter('All');
    setPriceTier('all');
    setOnlyNew(true);
    setSortBy('newest');
    window.requestAnimationFrame(scrollToCatalog);
  }, [scrollToCatalog]);

  const resetFilters = () => {
    setActiveCategory('All');
    setMaterialFilter('All');
    setPriceTier('all');
    setOnlyNew(false);
    setSortBy('featured');
  };

  const addToCart = useCallback(
    (
      product: Product,
      variant: ProductVariant,
      quantity = 1,
      monogram?: string,
      openDrawerAfter = false
    ) => {
      const cleanMono = monogram?.trim().toUpperCase() || '';
      const key = `${variant.id}::${cleanMono}`;

      setCart((prev) => {
        const existing = prev.find((item) => item.key === key);
        if (existing) {
          return prev.map((item) =>
            item.key === key
              ? {
                  ...item,
                  quantity: Math.min(variant.inventoryQty, item.quantity + quantity),
                }
              : item
          );
        }
        return [
          ...prev,
          {
            key,
            productId: product.id,
            handle: product.handle,
            title: product.title,
            subtitle: product.subtitle,
            category: product.category,
            image: product.images[0].src,
            variant,
            quantity,
            monogram: cleanMono || undefined,
          },
        ];
      });

      if (openDrawerAfter) {
        setCartOpen(true);
      } else {
        showToast(
          `Added ${product.title} (${variant.colorName})`,
          'View Bag',
          () => setCartOpen(true)
        );
      }
    },
    [showToast]
  );

  const handleExpressCheckout = useCallback(
    (
      product: Product,
      variant: ProductVariant,
      quantity: number,
      monogram?: string
    ) => {
      addToCart(product, variant, quantity, monogram, false);
      closeProduct();
      setCheckoutOpen(true);
    },
    [addToCart, closeProduct]
  );

  const updateCartQty = useCallback((key: string, qty: number) => {
    setCart((prev) =>
      qty <= 0
        ? prev.filter((item) => item.key !== key)
        : prev.map((item) => (item.key === key ? { ...item, quantity: qty } : item))
    );
  }, []);

  const removeCartItem = useCallback((key: string) => {
    setCart((prev) => prev.filter((item) => item.key !== key));
  }, []);

  const toggleWishlist = useCallback(
    (productId: string) => {
      const target = PRODUCTS.find((p) => p.id === productId);
      setWishlistIds((prev) => {
        const exists = prev.includes(productId);
        if (exists) {
          if (target) showToast(`Removed ${target.title} from saved pieces`);
          return prev.filter((id) => id !== productId);
        }
        if (target) {
          showToast(`Saved ${target.title}`, 'View Saved', () => setWishlistOpen(true));
        }
        return [...prev, productId];
      });
    },
    [showToast]
  );

  const handleOrderComplete = useCallback(
    (order: OrderRecord) => {
      setCart([]);
      setAppliedPromo(null);
      setGiftNote('');
      setGiftWrap(false);
      showToast(`Order ${order.orderNumber} confirmed.`);
    },
    [showToast]
  );

  // Filtered & sorted catalog
  const filteredProducts = useMemo(() => {
    let list = [...PRODUCTS];

    if (activeCategory !== 'All') {
      list = list.filter((p) => p.category === activeCategory);
    }
    if (materialFilter !== 'All') {
      list = list.filter((p) => p.materialGroup === materialFilter);
    }
    if (onlyNew) {
      list = list.filter((p) => p.isNew);
    }
    if (priceTier === 'under-1000') {
      list = list.filter((p) => p.price < 1000);
    } else if (priceTier === '1000-1500') {
      list = list.filter((p) => p.price >= 1000 && p.price <= 1500);
    } else if (priceTier === 'over-1500') {
      list = list.filter((p) => p.price > 1500);
    }

    switch (sortBy) {
      case 'price-asc':
        list.sort((a, b) => a.price - b.price);
        break;
      case 'price-desc':
        list.sort((a, b) => b.price - a.price);
        break;
      case 'bestsellers':
        list.sort(
          (a, b) =>
            Number(Boolean(b.isBestseller)) - Number(Boolean(a.isBestseller)) ||
            b.reviewCount - a.reviewCount
        );
        break;
      case 'newest':
        list.sort(
          (a, b) =>
            Number(Boolean(b.isNew)) - Number(Boolean(a.isNew)) ||
            a.featuredRank - b.featuredRank
        );
        break;
      case 'featured':
      default:
        list.sort((a, b) => a.index - b.index);
        break;
    }

    return list;
  }, [activeCategory, materialFilter, onlyNew, priceTier, sortBy]);

  const activeFilterCount =
    (materialFilter !== 'All' ? 1 : 0) +
    (priceTier !== 'all' ? 1 : 0) +
    (onlyNew ? 1 : 0);

  const cartCount = useMemo(
    () => cart.reduce((sum, item) => sum + item.quantity, 0),
    [cart]
  );

  const wishlistProducts = useMemo(
    () => PRODUCTS.filter((p) => wishlistIds.includes(p.id)),
    [wishlistIds]
  );

  const eveningProducts = useMemo(
    () => PRODUCTS.filter((p) => p.category === 'Evening & Mini'),
    []
  );

  const upsellProducts = useMemo(
    () => [PRODUCTS[16], PRODUCTS[13], PRODUCTS[4], PRODUCTS[17]],
    []
  );

  return (
    <div className="min-h-screen flex flex-col bg-ivory text-espresso">
      <Header
        cartCount={cartCount}
        wishlistCount={wishlistIds.length}
        currency={currency}
        onCurrencyChange={setCurrency}
        onOpenCart={() => setCartOpen(true)}
        onOpenWishlist={() => setWishlistOpen(true)}
        onOpenSearch={() => setSearchOpen(true)}
        onSelectCategory={handleSelectCategory}
        onFilterNewArrivals={handleFilterNewArrivals}
        activeCategory={activeCategory}
      />

      <main className="flex-1">
        {/* Full-bleed Campaign Hero */}
        <Hero
          onExploreAll={() => handleSelectCategory('All', true)}
          onExploreEvening={() => handleSelectCategory('Evening & Mini', true)}
        />

        {/* Visual 6-Tile Silhouette Strip */}
        <CollectionStrip
          products={PRODUCTS}
          activeCategory={activeCategory}
          onSelectCategory={handleSelectCategory}
        />

        {/* Complete 20-Piece Luxury Handbag Catalog */}
        <section
          id="catalog"
          className="max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-12 pt-14 sm:pt-20 scroll-mt-20"
        >
          {/* Section Title Row */}
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-8 border-b border-stone-border">
            <div>
              <p className="text-[10.5px] uppercase tracking-[0.24em] text-brass">
                {onlyNew
                  ? 'Automne / Hiver 2026 Releases'
                  : activeCategory === 'All'
                  ? 'The Complete Archive'
                  : `${activeCategory} Collection`}
              </p>
              <h2 className="font-serif font-light text-[34px] sm:text-[44px] leading-[1.06] text-espresso mt-1.5">
                {onlyNew
                  ? 'New Season Arrivals'
                  : activeCategory === 'All'
                  ? 'Women’s Luxury Handbags'
                  : `Fine Leather ${activeCategory}`}
              </h2>
            </div>

            <p className="text-[12px] uppercase tracking-[0.18em] text-stone-muted font-numeric">
              Showing {filteredProducts.length} of {PRODUCTS.length} silhouettes
            </p>
          </div>

          {/* Filter & Sort Control Bar */}
          <div className="py-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-stone-border/80">
            {/* Horizontal Category Tabs */}
            <div
              className="flex items-center gap-5 sm:gap-7 overflow-x-auto no-scrollbar pb-1 lg:pb-0"
              role="tablist"
              aria-label="Filter by category"
            >
              {CATEGORIES.map((cat) => {
                const active = activeCategory === cat && !onlyNew;
                const count =
                  cat === 'All'
                    ? PRODUCTS.length
                    : PRODUCTS.filter((p) => p.category === cat).length;
                return (
                  <button
                    key={cat}
                    role="tab"
                    type="button"
                    aria-selected={active}
                    onClick={() => handleSelectCategory(cat, false)}
                    className={`shrink-0 text-[11px] uppercase tracking-[0.18em] pb-1 border-b transition-colors font-numeric ${
                      active
                        ? 'text-espresso border-espresso font-medium'
                        : 'text-stone-muted border-transparent hover:text-espresso'
                    }`}
                  >
                    {cat === 'All' ? `All (${count})` : `${cat} (${count})`}
                  </button>
                );
              })}
            </div>

            {/* Right Controls: Refine + Sort + Grid Density */}
            <div className="flex flex-wrap items-center justify-between lg:justify-end gap-3 sm:gap-4">
              <button
                type="button"
                onClick={() => setFiltersOpen((o) => !o)}
                className={`inline-flex items-center gap-2 px-3.5 py-2 border text-[10.5px] uppercase tracking-[0.18em] transition-colors ${
                  filtersOpen || activeFilterCount > 0
                    ? 'border-espresso bg-linen text-espresso'
                    : 'border-stone-border text-espresso/85 hover:border-espresso'
                }`}
              >
                <SlidersHorizontal className="w-3.5 h-3.5 stroke-[1.5]" />
                <span>
                  Refine{activeFilterCount > 0 ? ` (${activeFilterCount})` : ''}
                </span>
              </button>

              <div className="flex items-center gap-2 border border-stone-border px-3 py-2 bg-ivory">
                <label
                  htmlFor="catalog-sort"
                  className="text-[10px] uppercase tracking-[0.16em] text-stone-muted hidden sm:inline"
                >
                  Sort:
                </label>
                <select
                  id="catalog-sort"
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as SortOption)}
                  className="bg-transparent text-[10.5px] uppercase tracking-[0.14em] text-espresso cursor-pointer pr-1"
                >
                  <option value="featured">Curated Order (01–20)</option>
                  <option value="bestsellers">Bestsellers</option>
                  <option value="newest">New Season</option>
                  <option value="price-asc">Price: Low to High</option>
                  <option value="price-desc">Price: High to Low</option>
                </select>
              </div>

              <div
                className="hidden lg:flex items-center border border-stone-border divide-x divide-stone-border"
                aria-label="Grid layout"
              >
                <button
                  type="button"
                  onClick={() => setGridCols(3)}
                  aria-label="3-column grid"
                  aria-pressed={gridCols === 3}
                  className={`p-2 transition-colors ${
                    gridCols === 3
                      ? 'bg-espresso text-ivory'
                      : 'text-stone-muted hover:text-espresso'
                  }`}
                >
                  <Grid3X3 className="w-3.5 h-3.5 stroke-[1.5]" />
                </button>
                <button
                  type="button"
                  onClick={() => setGridCols(4)}
                  aria-label="4-column grid"
                  aria-pressed={gridCols === 4}
                  className={`p-2 transition-colors ${
                    gridCols === 4
                      ? 'bg-espresso text-ivory'
                      : 'text-stone-muted hover:text-espresso'
                  }`}
                >
                  <LayoutGrid className="w-3.5 h-3.5 stroke-[1.5]" />
                </button>
              </div>
            </div>
          </div>

          {/* Expandable Refinement Panel */}
          {filtersOpen && (
            <div className="py-5 px-5 bg-linen border-b border-stone-border grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
              <div className="md:col-span-6">
                <p className="text-[10px] uppercase tracking-[0.2em] text-stone-muted mb-2.5">
                  Leather &amp; Finish
                </p>
                <div className="flex flex-wrap gap-2">
                  {MATERIALS.map((mat) => (
                    <button
                      key={mat}
                      type="button"
                      onClick={() => setMaterialFilter(mat)}
                      className={`px-3 py-1.5 text-[11px] border transition-colors ${
                        materialFilter === mat
                          ? 'bg-espresso text-ivory border-espresso'
                          : 'bg-ivory text-espresso border-stone-border hover:border-espresso/60'
                      }`}
                    >
                      {mat === 'All' ? 'All Materials' : mat}
                    </button>
                  ))}
                </div>
              </div>

              <div className="md:col-span-4">
                <p className="text-[10px] uppercase tracking-[0.2em] text-stone-muted mb-2.5">
                  Price Tier (USD)
                </p>
                <div className="flex flex-wrap gap-2">
                  {[
                    { id: 'all' as const, label: 'All Prices' },
                    { id: 'under-1000' as const, label: 'Under $1,000' },
                    { id: '1000-1500' as const, label: '$1,000 – $1,500' },
                    { id: 'over-1500' as const, label: '$1,500+' },
                  ].map((tier) => (
                    <button
                      key={tier.id}
                      type="button"
                      onClick={() => setPriceTier(tier.id)}
                      className={`px-3 py-1.5 text-[11px] border font-numeric transition-colors ${
                        priceTier === tier.id
                          ? 'bg-espresso text-ivory border-espresso'
                          : 'bg-ivory text-espresso border-stone-border hover:border-espresso/60'
                      }`}
                    >
                      {tier.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="md:col-span-2 flex flex-col justify-between gap-3">
                <label className="flex items-center gap-2 text-[11.5px] text-espresso cursor-pointer pt-1">
                  <input
                    type="checkbox"
                    checked={onlyNew}
                    onChange={(e) => setOnlyNew(e.target.checked)}
                    className="w-4 h-4 accent-espresso"
                  />
                  <span>New Season only</span>
                </label>
                {(activeFilterCount > 0 || activeCategory !== 'All') && (
                  <button
                    type="button"
                    onClick={resetFilters}
                    className="inline-flex items-center gap-1 text-[10.5px] uppercase tracking-[0.18em] text-brass-dark hover:text-espresso underline self-start"
                  >
                    <X className="w-3 h-3" />
                    <span>Clear all</span>
                  </button>
                )}
              </div>
            </div>
          )}

          {/* Active Filter Pills Summary */}
          {(activeFilterCount > 0 || onlyNew) && !filtersOpen && (
            <div className="pt-4 flex flex-wrap items-center gap-2 text-[11px]">
              {onlyNew && (
                <button
                  type="button"
                  onClick={() => setOnlyNew(false)}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-linen border border-stone-border text-espresso"
                >
                  <span>New Season</span>
                  <X className="w-3 h-3" />
                </button>
              )}
              {materialFilter !== 'All' && (
                <button
                  type="button"
                  onClick={() => setMaterialFilter('All')}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-linen border border-stone-border text-espresso"
                >
                  <span>{materialFilter}</span>
                  <X className="w-3 h-3" />
                </button>
              )}
              {priceTier !== 'all' && (
                <button
                  type="button"
                  onClick={() => setPriceTier('all')}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-linen border border-stone-border text-espresso"
                >
                  <span>
                    {priceTier === 'under-1000'
                      ? 'Under $1,000'
                      : priceTier === '1000-1500'
                      ? '$1,000 – $1,500'
                      : '$1,500+'}
                  </span>
                  <X className="w-3 h-3" />
                </button>
              )}
              <button
                type="button"
                onClick={resetFilters}
                className="text-[10.5px] uppercase tracking-[0.16em] text-stone-muted hover:text-espresso underline ml-1"
              >
                Reset
              </button>
            </div>
          )}

          {/* Product Grid */}
          {filteredProducts.length === 0 ? (
            <div className="py-24 text-center border-b border-stone-border">
              <p className="font-serif text-[28px] font-light text-espresso">
                No silhouettes match the selected refinement.
              </p>
              <p className="text-[13px] text-stone-muted font-light mt-2">
                Adjust your leather finish or price tier to explore the full 20-piece archive.
              </p>
              <button
                type="button"
                onClick={resetFilters}
                className="mt-6 bg-espresso text-ivory px-7 py-3 text-[11px] uppercase tracking-[0.2em] hover:bg-espresso-soft transition-colors"
              >
                Show All 20 Handbags
              </button>
            </div>
          ) : (
            <div
              className={`mt-8 sm:mt-10 grid grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-6 sm:gap-y-14 ${
                gridCols === 3 ? 'lg:grid-cols-3' : 'lg:grid-cols-4'
              }`}
            >
              {filteredProducts.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  currency={currency}
                  isWishlisted={wishlistIds.includes(product.id)}
                  onToggleWishlist={toggleWishlist}
                  onQuickAdd={(p, v) => addToCart(p, v, 1, undefined, false)}
                  onOpenProduct={openProduct}
                />
              ))}
            </div>
          )}
        </section>

        {/* Paris Atelier Savoir-Faire Editorial Split */}
        <AtelierSection
          onExploreIcons={() => handleSelectCategory('Top Handle', true)}
        />

        {/* Nocturne Evening Capsule Full-Bleed Campaign */}
        <NocturneBanner
          eveningProducts={eveningProducts}
          currency={currency}
          onShopEvening={() => handleSelectCategory('Evening & Mini', true)}
          onOpenProduct={(p) => openProduct(p)}
        />

        {/* Maison Services Strip */}
        <MaisonServicesStrip />
      </main>

      <Footer products={PRODUCTS} onSelectCategory={handleSelectCategory} />

      {/* Product Detail Modal */}
      <ProductDetailModal
        product={selectedProduct?.product ?? null}
        initialVariantId={selectedProduct?.variantId}
        allProducts={PRODUCTS}
        currency={currency}
        isWishlisted={
          selectedProduct ? wishlistIds.includes(selectedProduct.product.id) : false
        }
        onClose={closeProduct}
        onToggleWishlist={toggleWishlist}
        onAddToCart={(p, v, qty, mono) => addToCart(p, v, qty, mono, true)}
        onExpressCheckout={handleExpressCheckout}
        onSelectProduct={(p) => openProduct(p)}
      />

      {/* Slide-Over Shopify Cart Drawer */}
      <CartDrawer
        isOpen={cartOpen}
        items={cart}
        currency={currency}
        upsellProducts={upsellProducts}
        giftWrap={giftWrap}
        giftNote={giftNote}
        appliedPromo={appliedPromo}
        onClose={() => setCartOpen(false)}
        onUpdateQty={updateCartQty}
        onRemoveItem={removeCartItem}
        onToggleGiftWrap={setGiftWrap}
        onChangeGiftNote={setGiftNote}
        onApplyPromo={setAppliedPromo}
        onQuickAdd={(p, v) => addToCart(p, v, 1, undefined, false)}
        onProceedToCheckout={() => {
          setCartOpen(false);
          setCheckoutOpen(true);
        }}
      />

      {/* Saved Pieces Wishlist Drawer */}
      <WishlistDrawer
        isOpen={wishlistOpen}
        products={wishlistProducts}
        currency={currency}
        onClose={() => setWishlistOpen(false)}
        onRemove={toggleWishlist}
        onMoveToBag={(p, v) => {
          addToCart(p, v, 1, undefined, false);
          setWishlistOpen(false);
          setCartOpen(true);
        }}
        onOpenProduct={(p) => openProduct(p)}
      />

      {/* Predictive Search Overlay */}
      <SearchModal
        isOpen={searchOpen}
        products={PRODUCTS}
        currency={currency}
        onClose={() => setSearchOpen(false)}
        onSelectProduct={(p) => openProduct(p)}
      />

      {/* Multi-Step Shopify Checkout Modal */}
      <CheckoutModal
        isOpen={checkoutOpen}
        items={cart}
        currency={currency}
        giftWrap={giftWrap}
        giftNote={giftNote}
        appliedPromo={appliedPromo}
        onClose={() => setCheckoutOpen(false)}
        onOrderComplete={handleOrderComplete}
      />

      {/* Quiet Editorial Toast */}
      <Toast
        message={toast?.message ?? null}
        actionLabel={toast?.actionLabel}
        onAction={toast?.onAction}
      />
    </div>
  );
}

export default App;
