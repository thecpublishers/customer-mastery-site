export const PRODUCTS = {
  single: { name: 'Single paperback', qty: 1, price: 15000, physical: true },
  bundle: { name: 'Five-copy paperback bundle', qty: 5, price: 35000, physical: true },
  ebook: { name: 'E-book', qty: 1, price: 10000, physical: false },
} as const;
export type ProductId = keyof typeof PRODUCTS;
/** Set to an approved naira amount. null means "not yet supplied". */
export const DELIVERY_FEE: number | null = null;
export const BANK = { bank: 'FCMB', name: 'THEC PRINTS & PUBLISHING LTD', number: '2003222200' };
/** Publisher to supply. Empty strings are hidden or shown as pending. */
export const PUBLISHER = { email: '', phone: '', deliveryInfo: '', ebookInfo: '' };
