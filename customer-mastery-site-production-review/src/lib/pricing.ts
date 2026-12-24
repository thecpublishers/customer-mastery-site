import { DELIVERY_FEE, PRODUCTS, ProductId } from '../data/config';
export const naira = (n: number) => '₦' + n.toLocaleString('en-NG');
export function quote(id: ProductId) {
  const p = PRODUCTS[id];
  const savings = id === 'bundle' ? p.qty * PRODUCTS.single.price - p.price : 0;
  const delivery = p.physical ? DELIVERY_FEE : 0;
  return { ...p, subtotal: p.price, savings, delivery, total: p.price + (delivery ?? 0) };
}
