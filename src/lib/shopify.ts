import { CartItem, CurrencyCode, Product } from '../types/shopify';

/**
 * Optional Shopify Storefront API configuration.
 * Add VITE_SHOPIFY_STORE_DOMAIN and VITE_SHOPIFY_STOREFRONT_TOKEN to `.env`
 * to switch from the bundled 20-product catalog to your live Shopify store.
 */
const SHOPIFY_DOMAIN = import.meta.env.VITE_SHOPIFY_STORE_DOMAIN as string | undefined;
const SHOPIFY_TOKEN = import.meta.env.VITE_SHOPIFY_STOREFRONT_TOKEN as string | undefined;
const API_VERSION = '2025-10';

export const isLiveShopifyConfigured = Boolean(SHOPIFY_DOMAIN && SHOPIFY_TOKEN);

export const CURRENCY_CONFIG: Record<
  CurrencyCode,
  { symbol: string; rate: number; label: string }
> = {
  USD: { symbol: '$', rate: 1, label: 'USD $' },
  EUR: { symbol: '€', rate: 0.92, label: 'EUR €' },
  GBP: { symbol: '£', rate: 0.79, label: 'GBP £' },
};

export const FREE_SHIPPING_THRESHOLD_USD = 750;

export function formatMoney(amountUsd: number, currency: CurrencyCode = 'USD'): string {
  const { symbol, rate } = CURRENCY_CONFIG[currency];
  const converted = Math.round(amountUsd * rate);
  return `${symbol}${converted.toLocaleString('en-US')}`;
}

export async function shopifyStorefrontFetch<T>(
  query: string,
  variables: Record<string, unknown> = {}
): Promise<T> {
  if (!SHOPIFY_DOMAIN || !SHOPIFY_TOKEN) {
    throw new Error('Shopify Storefront API credentials are not configured.');
  }
  const endpoint = `https://${SHOPIFY_DOMAIN.replace(/^https?:\/\//, '')}/api/${API_VERSION}/graphql.json`;
  const response = await fetch(endpoint, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'X-Shopify-Storefront-Access-Token': SHOPIFY_TOKEN,
    },
    body: JSON.stringify({ query, variables }),
  });

  if (!response.ok) {
    throw new Error(`Shopify Storefront request failed (${response.status})`);
  }

  const json = await response.json();
  if (json.errors?.length) {
    throw new Error(json.errors[0].message);
  }
  return json.data as T;
}

const CREATE_CART_MUTATION = `
  mutation cartCreate($input: CartInput!) {
    cartCreate(input: $input) {
      cart {
        id
        checkoutUrl
      }
      userErrors {
        field
        message
      }
    }
  }
`;

export async function createLiveShopifyCheckout(
  items: CartItem[],
  note?: string,
  discountCode?: string
): Promise<string | null> {
  if (!isLiveShopifyConfigured) return null;

  const lines = items.map((item) => ({
    merchandiseId: item.variant.id,
    quantity: item.quantity,
    attributes: item.monogram
      ? [{ key: 'Complimentary Monogram', value: item.monogram }]
      : [],
  }));

  const data = await shopifyStorefrontFetch<{
    cartCreate: {
      cart: { id: string; checkoutUrl: string } | null;
      userErrors: { message: string }[];
    };
  }>(CREATE_CART_MUTATION, {
    input: {
      lines,
      note: note || undefined,
      discountCodes: discountCode ? [discountCode] : undefined,
    },
  });

  return data.cartCreate.cart?.checkoutUrl ?? null;
}

export function validatePromoCode(
  rawCode: string,
  subtotalUsd: number
): { valid: boolean; code: string; discountUsd: number; message: string } {
  const code = rawCode.trim().toUpperCase();
  if (!code) {
    return { valid: false, code: '', discountUsd: 0, message: 'Enter a privilege code.' };
  }
  if (code === 'SOREL10') {
    const discountUsd = Math.round(subtotalUsd * 0.1);
    return {
      valid: true,
      code,
      discountUsd,
      message: '10% welcome privilege applied.',
    };
  }
  if (code === 'ATELIER15') {
    if (subtotalUsd < 1500) {
      return {
        valid: false,
        code,
        discountUsd: 0,
        message: 'ATELIER15 applies on orders over $1,500.',
      };
    }
    const discountUsd = Math.round(subtotalUsd * 0.15);
    return {
      valid: true,
      code,
      discountUsd,
      message: '15% private client privilege applied.',
    };
  }
  return {
    valid: false,
    code,
    discountUsd: 0,
    message: 'Unrecognized code. Try SOREL10 or ATELIER15.',
  };
}

export function buildShopifyCsv(products: Product[], baseUrl = ''): string {
  const headers = [
    'Handle',
    'Title',
    'Body (HTML)',
    'Vendor',
    'Product Category',
    'Type',
    'Tags',
    'Published',
    'Option1 Name',
    'Option1 Value',
    'Variant SKU',
    'Variant Grams',
    'Variant Inventory Tracker',
    'Variant Inventory Qty',
    'Variant Inventory Policy',
    'Variant Fulfillment Service',
    'Variant Price',
    'Variant Compare At Price',
    'Variant Requires Shipping',
    'Variant Taxable',
    'Image Src',
    'Image Position',
    'Image Alt Text',
    'Status',
  ];

  const escape = (val: string | number | undefined) => {
    const str = val === undefined ? '' : String(val);
    return `"${str.replace(/"/g, '""')}"`;
  };

  const rows: string[] = [headers.map(escape).join(',')];

  for (const p of products) {
    const bodyHtml = `<p>${p.description}</p><ul><li><strong>Leather:</strong> ${p.leatherOrigin}</li><li><strong>Hardware:</strong> ${p.hardware}</li><li><strong>Dimensions:</strong> ${p.dimensions.widthCm} × ${p.dimensions.heightCm} × ${p.dimensions.depthCm} cm</li></ul>`;
    p.variants.forEach((v, idx) => {
      const isFirst = idx === 0;
      const img = p.images[idx] ?? (isFirst ? p.images[0] : undefined);
      rows.push(
        [
          p.handle,
          isFirst ? p.title : '',
          isFirst ? bodyHtml : '',
          isFirst ? p.vendor : '',
          isFirst ? 'Apparel & Accessories > Handbags, Wallets & Cases > Handbags' : '',
          isFirst ? p.category : '',
          isFirst ? p.tags.join(', ') : '',
          isFirst ? 'TRUE' : '',
          isFirst ? 'Color' : '',
          v.colorName,
          v.sku,
          p.dimensions.weightGrams,
          'shopify',
          v.inventoryQty,
          'deny',
          'manual',
          v.price.toFixed(2),
          v.compareAtPrice ? v.compareAtPrice.toFixed(2) : '',
          'TRUE',
          'TRUE',
          img ? `${baseUrl}${img.src}` : '',
          img ? idx + 1 : '',
          img ? img.alt : '',
          isFirst ? 'active' : '',
        ]
          .map(escape)
          .join(',')
      );
    });
  }
  return rows.join('\n');
}
