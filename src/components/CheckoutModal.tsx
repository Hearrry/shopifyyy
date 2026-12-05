import React, { useEffect, useState } from 'react';
import {
  CheckCircle2,
  ChevronLeft,
  CreditCard,
  Lock,
  Printer,
  ShieldCheck,
  Sparkles,
  X,
} from 'lucide-react';
import { CartItem, CurrencyCode, OrderRecord } from '../types/shopify';
import {
  createLiveShopifyCheckout,
  FREE_SHIPPING_THRESHOLD_USD,
  formatMoney,
  isLiveShopifyConfigured,
  validatePromoCode,
} from '../lib/shopify';

interface CheckoutModalProps {
  isOpen: boolean;
  items: CartItem[];
  currency: CurrencyCode;
  giftWrap: boolean;
  giftNote: string;
  appliedPromo: { code: string; discountUsd: number } | null;
  onClose: () => void;
  onOrderComplete: (order: OrderRecord) => void;
}

type Step = 'information' | 'shipping' | 'payment' | 'confirmation';

export const CheckoutModal: React.FC<CheckoutModalProps> = ({
  isOpen,
  items,
  currency,
  giftWrap,
  giftNote,
  appliedPromo,
  onClose,
  onOrderComplete,
}) => {
  const [step, setStep] = useState<Step>('information');
  const [submitting, setSubmitting] = useState(false);
  const [confirmedOrder, setConfirmedOrder] = useState<OrderRecord | null>(null);

  // Form fields
  const [email, setEmail] = useState('');
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [address, setAddress] = useState('');
  const [city, setCity] = useState('');
  const [postal, setPostal] = useState('');
  const [country, setCountry] = useState('France');
  const [phone, setPhone] = useState('');
  const [shippingMethod, setShippingMethod] = useState<'express' | 'courier' | 'pickup'>(
    'express'
  );
  const [paymentMethod, setPaymentMethod] = useState<'card' | 'shop_pay' | 'apple_pay'>(
    'card'
  );
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    setStep('information');
    setConfirmedOrder(null);
    setError('');
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prev;
    };
  }, [isOpen]);

  if (!isOpen) return null;

  const subtotalUsd = items.reduce((s, i) => s + i.variant.price * i.quantity, 0);
  const discountUsd = appliedPromo
    ? validatePromoCode(appliedPromo.code, subtotalUsd).discountUsd
    : 0;
  const netSubtotal = Math.max(0, subtotalUsd - discountUsd);
  const baseExpressCost = netSubtotal >= FREE_SHIPPING_THRESHOLD_USD ? 0 : 25;
  const shippingCost =
    shippingMethod === 'express'
      ? baseExpressCost
      : shippingMethod === 'courier'
      ? 45
      : 0;
  const totalUsd = netSubtotal + shippingCost;

  const shippingLabel =
    shippingMethod === 'express'
      ? 'DHL Express Insured (2–4 business days)'
      : shippingMethod === 'courier'
      ? 'White-Glove Same-Day Courier (Paris / Milan / London)'
      : 'Boutique Collection · 14 Rue Saint-Honoré, Paris';

  const handleInfoNext = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.includes('@') || !firstName.trim() || !address.trim() || !city.trim()) {
      setError('Please complete your contact email, name, street address, and city.');
      return;
    }
    setError('');
    setStep('shipping');
  };

  const handlePlaceOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError('');

    try {
      // If real Shopify Storefront API credentials are configured, redirect to hosted Shopify checkout
      if (isLiveShopifyConfigured) {
        const noteText = giftWrap ? `Gift Wrap: Yes. Card: ${giftNote}` : giftNote;
        const checkoutUrl = await createLiveShopifyCheckout(
          items,
          noteText,
          appliedPromo?.code
        );
        if (checkoutUrl) {
          window.location.href = checkoutUrl;
          return;
        }
      }

      // Simulated storefront order placement
      await new Promise((r) => setTimeout(r, 700));
      const orderNum = `MS-2026-${Math.floor(1000 + Math.random() * 9000)}`;
      const record: OrderRecord = {
        orderNumber: orderNum,
        createdAt: new Date().toLocaleDateString('en-US', {
          month: 'long',
          day: 'numeric',
          year: 'numeric',
        }),
        email: email.trim(),
        customerName: `${firstName.trim()} ${lastName.trim()}`.trim(),
        address: `${address.trim()}${postal ? `, ${postal.trim()}` : ''}`,
        city: city.trim(),
        country,
        shippingMethod: shippingLabel,
        items: [...items],
        subtotal: subtotalUsd,
        discountCode: appliedPromo?.code,
        discountAmount: discountUsd,
        shippingCost,
        total: totalUsd,
        currency,
        giftWrap,
        giftNote: giftWrap ? giftNote : undefined,
      };
      setConfirmedOrder(record);
      setStep('confirmation');
      onOrderComplete(record);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to complete checkout.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-0 sm:p-4 lg:p-6"
      role="dialog"
      aria-modal="true"
      aria-label="Shopify Checkout"
    >
      <div
        className="fixed inset-0 bg-espresso/60 backdrop-blur-[3px]"
        onClick={step === 'confirmation' ? onClose : undefined}
      />

      <div className="relative z-10 w-full max-w-[1040px] h-full sm:h-auto sm:max-h-[92vh] bg-ivory overflow-y-auto border-0 sm:border border-stone-border animate-scaleIn">
        {/* Top Bar */}
        <div className="sticky top-0 z-20 bg-ivory border-b border-stone-border px-6 sm:px-10 py-4 flex items-center justify-between">
          <div className="flex items-baseline gap-3">
            <span className="font-serif text-[20px] tracking-[0.26em] uppercase text-espresso">
              Maison Sorel
            </span>
            <span className="hidden sm:inline text-[10px] uppercase tracking-[0.2em] text-stone-muted">
              Checkout
            </span>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 text-espresso hover:text-brass transition-colors"
            aria-label="Close checkout"
          >
            <X className="w-5 h-5 stroke-[1.4]" />
          </button>
        </div>

        {step === 'confirmation' && confirmedOrder ? (
          <div className="max-w-2xl mx-auto px-6 sm:px-10 py-12 sm:py-16 text-center">
            <CheckCircle2 className="w-11 h-11 text-brass stroke-[1.2] mx-auto mb-5" />
            <p className="text-[10.5px] uppercase tracking-[0.24em] text-stone-muted">
              Order Confirmed · {confirmedOrder.orderNumber}
            </p>
            <h2 className="font-serif font-light text-[38px] sm:text-[44px] text-espresso mt-2 leading-tight">
              Merci, <span className="italic">{confirmedOrder.customerName}</span>
            </h2>
            <p className="text-[13.5px] text-stone-muted font-light mt-3 leading-relaxed">
              Your simulated order receipt has been prepared for{' '}
              <span className="text-espresso">{confirmedOrder.email}</span>. Our Paris
              atelier team packages every silhouette in signature linen with an embossed
              authenticity card.
            </p>

            <div className="mt-8 text-left border border-stone-border bg-linen p-6 space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-[12.5px] pb-5 border-b border-stone-border">
                <div>
                  <p className="text-[10px] uppercase tracking-[0.18em] text-stone-soft mb-1">
                    Delivery Destination
                  </p>
                  <p className="text-espresso">{confirmedOrder.customerName}</p>
                  <p className="text-stone-muted">{confirmedOrder.address}</p>
                  <p className="text-stone-muted">
                    {confirmedOrder.city}, {confirmedOrder.country}
                  </p>
                </div>
                <div>
                  <p className="text-[10px] uppercase tracking-[0.18em] text-stone-soft mb-1">
                    Shipping Method
                  </p>
                  <p className="text-espresso">{confirmedOrder.shippingMethod}</p>
                  <p className="text-stone-muted mt-1">Date: {confirmedOrder.createdAt}</p>
                </div>
              </div>

              <ul className="divide-y divide-stone-border">
                {confirmedOrder.items.map((item) => (
                  <li key={item.key} className="py-3 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <img
                        src={item.image}
                        alt={item.title}
                        className="w-11 h-14 object-cover bg-parchment shrink-0"
                      />
                      <div className="min-w-0">
                        <p className="font-serif text-[16px] text-espresso truncate">
                          {item.title} × {item.quantity}
                        </p>
                        <p className="text-[11px] text-stone-muted">
                          {item.variant.colorName}
                          {item.monogram ? ` · Monogram "${item.monogram}"` : ''}
                        </p>
                      </div>
                    </div>
                    <span className="text-[13px] font-numeric text-espresso shrink-0">
                      {formatMoney(item.variant.price * item.quantity, confirmedOrder.currency)}
                    </span>
                  </li>
                ))}
              </ul>

              {confirmedOrder.giftWrap && (
                <p className="text-[11.5px] text-brass-dark pt-1">
                  Includes complimentary ribbon wrapping &amp; letterpress card
                  {confirmedOrder.giftNote ? `: “${confirmedOrder.giftNote}”` : '.'}
                </p>
              )}

              <div className="pt-4 border-t border-stone-border space-y-1 text-[12.5px]">
                <div className="flex justify-between text-stone-muted">
                  <span>Subtotal</span>
                  <span className="font-numeric">
                    {formatMoney(confirmedOrder.subtotal, confirmedOrder.currency)}
                  </span>
                </div>
                {confirmedOrder.discountAmount > 0 && (
                  <div className="flex justify-between text-brass-dark">
                    <span>Privilege ({confirmedOrder.discountCode})</span>
                    <span className="font-numeric">
                      −{formatMoney(confirmedOrder.discountAmount, confirmedOrder.currency)}
                    </span>
                  </div>
                )}
                <div className="flex justify-between text-stone-muted">
                  <span>Shipping</span>
                  <span className="font-numeric">
                    {confirmedOrder.shippingCost === 0
                      ? 'Complimentary'
                      : formatMoney(confirmedOrder.shippingCost, confirmedOrder.currency)}
                  </span>
                </div>
                <div className="flex justify-between pt-2 border-t border-stone-border text-espresso font-medium">
                  <span className="uppercase text-[11px] tracking-[0.18em]">Total Paid</span>
                  <span className="font-serif text-[22px] font-numeric">
                    {formatMoney(confirmedOrder.total, confirmedOrder.currency)}
                  </span>
                </div>
              </div>
            </div>

            <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex items-center gap-2 border border-stone-border px-5 py-3 text-[11px] uppercase tracking-[0.18em] text-espresso hover:border-espresso transition-colors"
              >
                <Printer className="w-3.5 h-3.5" />
                <span>Print Receipt</span>
              </button>
              <button
                type="button"
                onClick={onClose}
                className="bg-espresso text-ivory px-7 py-3 text-[11px] uppercase tracking-[0.2em] hover:bg-espresso-soft transition-colors"
              >
                Return to Boutique
              </button>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12">
            {/* Left Checkout Steps */}
            <div className="lg:col-span-7 p-6 sm:p-10">
              {/* Step Breadcrumb */}
              <ol className="flex items-center gap-2 text-[10.5px] uppercase tracking-[0.18em] mb-7">
                {(['information', 'shipping', 'payment'] as const).map((s, idx) => (
                  <React.Fragment key={s}>
                    <li
                      className={
                        step === s
                          ? 'text-espresso font-medium'
                          : 'text-stone-soft'
                      }
                    >
                      {idx + 1}. {s}
                    </li>
                    {idx < 2 && <span className="text-stone-border">/</span>}
                  </React.Fragment>
                ))}
              </ol>

              {error && (
                <div className="mb-5 p-3 bg-red-50 border border-red-200 text-red-900 text-[12px]">
                  {error}
                </div>
              )}

              {step === 'information' && (
                <form onSubmit={handleInfoNext} className="space-y-6">
                  <div>
                    <h3 className="font-serif text-[24px] text-espresso mb-3">
                      Contact Information
                    </h3>
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="Email address"
                      className="w-full px-3.5 py-3 bg-ivory border border-stone-border text-[13px] focus:border-espresso"
                    />
                  </div>

                  <div>
                    <h3 className="font-serif text-[24px] text-espresso mb-3">
                      Shipping Address
                    </h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <input
                        type="text"
                        required
                        value={firstName}
                        onChange={(e) => setFirstName(e.target.value)}
                        placeholder="First name"
                        className="px-3.5 py-3 bg-ivory border border-stone-border text-[13px]"
                      />
                      <input
                        type="text"
                        required
                        value={lastName}
                        onChange={(e) => setLastName(e.target.value)}
                        placeholder="Last name"
                        className="px-3.5 py-3 bg-ivory border border-stone-border text-[13px]"
                      />
                      <input
                        type="text"
                        required
                        value={address}
                        onChange={(e) => setAddress(e.target.value)}
                        placeholder="Street address & apartment"
                        className="sm:col-span-2 px-3.5 py-3 bg-ivory border border-stone-border text-[13px]"
                      />
                      <input
                        type="text"
                        required
                        value={city}
                        onChange={(e) => setCity(e.target.value)}
                        placeholder="City"
                        className="px-3.5 py-3 bg-ivory border border-stone-border text-[13px]"
                      />
                      <input
                        type="text"
                        value={postal}
                        onChange={(e) => setPostal(e.target.value)}
                        placeholder="Postal / ZIP code"
                        className="px-3.5 py-3 bg-ivory border border-stone-border text-[13px]"
                      />
                      <select
                        value={country}
                        onChange={(e) => setCountry(e.target.value)}
                        className="px-3.5 py-3 bg-ivory border border-stone-border text-[13px]"
                      >
                        <option>France</option>
                        <option>United States</option>
                        <option>United Kingdom</option>
                        <option>Italy</option>
                        <option>Pakistan</option>
                        <option>United Arab Emirates</option>
                        <option>Switzerland</option>
                        <option>Canada</option>
                        <option>Singapore</option>
                      </select>
                      <input
                        type="tel"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="Phone (for DHL courier)"
                        className="px-3.5 py-3 bg-ivory border border-stone-border text-[13px]"
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    className="w-full h-12 bg-espresso text-ivory text-[11px] uppercase tracking-[0.22em] hover:bg-espresso-soft transition-colors"
                  >
                    Continue to Delivery
                  </button>
                </form>
              )}

              {step === 'shipping' && (
                <div className="space-y-6">
                  <div className="p-4 bg-linen border border-stone-border text-[12.5px] space-y-1.5">
                    <div className="flex justify-between">
                      <span className="text-stone-muted">Contact</span>
                      <span className="text-espresso">{email}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-stone-muted">Ship to</span>
                      <span className="text-espresso text-right">
                        {address}, {city}, {country}
                      </span>
                    </div>
                  </div>

                  <div>
                    <h3 className="font-serif text-[24px] text-espresso mb-3">
                      Delivery Method
                    </h3>
                    <div className="space-y-2.5">
                      {[
                        {
                          id: 'express' as const,
                          title: 'DHL Express Insured',
                          eta: '2–4 business days · Signature required',
                          cost:
                            baseExpressCost === 0
                              ? 'Complimentary'
                              : formatMoney(baseExpressCost, currency),
                        },
                        {
                          id: 'courier' as const,
                          title: 'White-Glove Same-Day Courier',
                          eta: 'Available in Paris, Milan & London',
                          cost: formatMoney(45, currency),
                        },
                        {
                          id: 'pickup' as const,
                          title: 'Boutique Collection · Paris Flagship',
                          eta: 'Ready in 2 hours · 14 Rue Saint-Honoré',
                          cost: 'Complimentary',
                        },
                      ].map((opt) => (
                        <label
                          key={opt.id}
                          className={`flex items-center justify-between p-4 border cursor-pointer transition-colors ${
                            shippingMethod === opt.id
                              ? 'border-espresso bg-linen'
                              : 'border-stone-border hover:border-espresso/40'
                          }`}
                        >
                          <div className="flex items-start gap-3">
                            <input
                              type="radio"
                              name="shipping"
                              checked={shippingMethod === opt.id}
                              onChange={() => setShippingMethod(opt.id)}
                              className="mt-1 accent-espresso"
                            />
                            <div>
                              <p className="text-[13px] font-medium text-espresso">
                                {opt.title}
                              </p>
                              <p className="text-[11.5px] text-stone-muted">{opt.eta}</p>
                            </div>
                          </div>
                          <span className="text-[12.5px] font-numeric text-espresso">
                            {opt.cost}
                          </span>
                        </label>
                      ))}
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-4 pt-2">
                    <button
                      type="button"
                      onClick={() => setStep('information')}
                      className="inline-flex items-center gap-1 text-[11px] uppercase tracking-[0.16em] text-stone-muted hover:text-espresso"
                    >
                      <ChevronLeft className="w-3.5 h-3.5" />
                      <span>Return</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setStep('payment')}
                      className="px-8 h-12 bg-espresso text-ivory text-[11px] uppercase tracking-[0.22em] hover:bg-espresso-soft transition-colors"
                    >
                      Continue to Payment
                    </button>
                  </div>
                </div>
              )}

              {step === 'payment' && (
                <form onSubmit={handlePlaceOrder} className="space-y-6">
                  <div className="p-3.5 bg-linen border border-brass/35 text-[11.5px] text-espresso/85 flex items-start gap-2.5">
                    <ShieldCheck className="w-4 h-4 text-brass shrink-0 mt-0.5" />
                    <p>
                      {isLiveShopifyConfigured
                        ? 'Live Shopify Storefront API connected. Submitting opens your hosted Shopify checkout.'
                        : 'Demo Storefront Preview — No real payment is processed or stored. Add Shopify Storefront API env keys to enable live billing.'}
                    </p>
                  </div>

                  <div>
                    <h3 className="font-serif text-[24px] text-espresso mb-3">
                      Payment Selection
                    </h3>
                    <div className="space-y-2.5">
                      {[
                        {
                          id: 'card' as const,
                          label: 'Credit or Debit Card',
                          sub: 'Visa, Mastercard, American Express',
                        },
                        {
                          id: 'shop_pay' as const,
                          label: 'Shop Pay',
                          sub: `4 interest-free payments of ${formatMoney(totalUsd / 4, currency)}`,
                        },
                        {
                          id: 'apple_pay' as const,
                          label: 'Apple Pay Express',
                          sub: 'Instant biometric authorization',
                        },
                      ].map((pm) => (
                        <div
                          key={pm.id}
                          className={`border transition-colors ${
                            paymentMethod === pm.id
                              ? 'border-espresso bg-linen'
                              : 'border-stone-border'
                          }`}
                        >
                          <label className="flex items-center justify-between p-4 cursor-pointer">
                            <div className="flex items-center gap-3">
                              <input
                                type="radio"
                                name="payment"
                                checked={paymentMethod === pm.id}
                                onChange={() => setPaymentMethod(pm.id)}
                                className="accent-espresso"
                              />
                              <div>
                                <p className="text-[13px] font-medium text-espresso">
                                  {pm.label}
                                </p>
                                <p className="text-[11.5px] text-stone-muted">{pm.sub}</p>
                              </div>
                            </div>
                            <CreditCard className="w-4 h-4 text-stone-muted stroke-[1.4]" />
                          </label>
                          {pm.id === 'card' && paymentMethod === 'card' && (
                            <div className="px-4 pb-4 pt-1 text-[11.5px] text-stone-muted">
                              <p className="bg-ivory border border-dashed border-stone-border p-3">
                                Simulated demo authorization active (Test Card •••• 4242).
                                Do not enter real card numbers.
                              </p>
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-4 pt-2">
                    <button
                      type="button"
                      onClick={() => setStep('shipping')}
                      className="inline-flex items-center gap-1 text-[11px] uppercase tracking-[0.16em] text-stone-muted hover:text-espresso"
                    >
                      <ChevronLeft className="w-3.5 h-3.5" />
                      <span>Delivery</span>
                    </button>
                    <button
                      type="submit"
                      disabled={submitting}
                      className="px-8 h-12 bg-espresso text-ivory text-[11px] uppercase tracking-[0.22em] hover:bg-espresso-soft transition-colors flex items-center gap-2 disabled:opacity-60 font-numeric"
                    >
                      <Lock className="w-3.5 h-3.5" />
                      <span>
                        {submitting
                          ? 'Authorizing…'
                          : `Complete Order · ${formatMoney(totalUsd, currency)}`}
                      </span>
                    </button>
                  </div>
                </form>
              )}
            </div>

            {/* Right Sticky Order Summary */}
            <aside className="lg:col-span-5 bg-linen border-t lg:border-t-0 lg:border-l border-stone-border p-6 sm:p-8">
              <p className="text-[10.5px] uppercase tracking-[0.22em] text-stone-muted mb-5">
                Order Summary ({items.reduce((s, i) => s + i.quantity, 0)})
              </p>
              <ul className="space-y-4 pb-5 border-b border-stone-border">
                {items.map((item) => (
                  <li key={item.key} className="flex items-center gap-3.5">
                    <div className="relative shrink-0">
                      <img
                        src={item.image}
                        alt={item.title}
                        className="w-14 h-[70px] object-cover bg-parchment border border-stone-border"
                      />
                      <span className="absolute -top-2 -right-2 w-5 h-5 rounded-full bg-espresso text-ivory text-[10px] flex items-center justify-center font-numeric">
                        {item.quantity}
                      </span>
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-serif text-[16px] text-espresso truncate">
                        {item.title}
                      </p>
                      <p className="text-[11px] text-stone-muted">
                        {item.variant.colorName}
                      </p>
                      {item.monogram && (
                        <p className="inline-flex items-center gap-1 text-[10px] text-brass-dark mt-0.5">
                          <Sparkles className="w-2.5 h-2.5" /> Monogram: {item.monogram}
                        </p>
                      )}
                    </div>
                    <span className="text-[12.5px] font-numeric text-espresso shrink-0">
                      {formatMoney(item.variant.price * item.quantity, currency)}
                    </span>
                  </li>
                ))}
              </ul>

              <div className="py-5 space-y-2 text-[12.5px] border-b border-stone-border">
                <div className="flex justify-between text-stone-muted">
                  <span>Subtotal</span>
                  <span className="font-numeric text-espresso">
                    {formatMoney(subtotalUsd, currency)}
                  </span>
                </div>
                {discountUsd > 0 && (
                  <div className="flex justify-between text-brass-dark">
                    <span>Privilege ({appliedPromo?.code})</span>
                    <span className="font-numeric">
                      −{formatMoney(discountUsd, currency)}
                    </span>
                  </div>
                )}
                <div className="flex justify-between text-stone-muted">
                  <span>Shipping</span>
                  <span className="font-numeric text-espresso">
                    {shippingCost === 0
                      ? 'Complimentary'
                      : formatMoney(shippingCost, currency)}
                  </span>
                </div>
                {giftWrap && (
                  <div className="flex justify-between text-stone-muted">
                    <span>Linen Box &amp; Ribbon</span>
                    <span className="text-espresso">Complimentary</span>
                  </div>
                )}
              </div>

              <div className="pt-4 flex items-baseline justify-between">
                <div>
                  <span className="text-[11px] uppercase tracking-[0.2em] text-espresso font-medium">
                    Total
                  </span>
                  <p className="text-[10.5px] text-stone-muted">Includes VAT &amp; duties</p>
                </div>
                <span className="font-serif text-[26px] text-espresso font-numeric">
                  {formatMoney(totalUsd, currency)}
                </span>
              </div>
            </aside>
          </div>
        )}
      </div>
    </div>
  );
};
