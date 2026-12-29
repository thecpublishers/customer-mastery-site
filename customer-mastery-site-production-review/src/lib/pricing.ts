import { DELIVERY_FEE, PRODUCTS, ProductId, VAT_RATE } from '../data/config';
export const naira = (n: number) => '₦' + n.toLocaleString('en-NG');
export function quote(id: ProductId, quantity = 1) {
  const p = PRODUCTS[id];
  const qty = id === 'ebook' ? 1 : Math.max(1, Math.min(100, Math.floor(quantity)));
  const subtotal = id === 'ebook' ? 10000 : qty <= 4 ? qty * 15000 : 35000 + (qty - 5) * 7000;
  const vat = Math.round(subtotal * VAT_RATE);
  const delivery = p.physical ? DELIVERY_FEE : 0;
  return { ...p, name: p.name, qty, subtotal, vat, delivery, total: subtotal + vat + delivery, savings: id === 'paperback' && qty >= 5 ? qty * 15000 - subtotal : 0 };
}
