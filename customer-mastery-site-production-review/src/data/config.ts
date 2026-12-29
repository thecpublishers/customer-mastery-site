export const PRODUCTS = {
  paperback: { name: 'Paperback', physical: true },
  ebook: { name: 'E-book', physical: false },
} as const;
export type ProductId = keyof typeof PRODUCTS;
export const VAT_RATE = 0.075;
export const DELIVERY_FEE = 0;
export const BANK = { bank: 'FCMB', name: 'THEC PRINTS & PUBLISHING LTD', number: '2003222200' };
export const PUBLISHER = { email: '', phone: '', deliveryInfo: '', ebookInfo: '' };
