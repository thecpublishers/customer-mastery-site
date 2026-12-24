import type { ProductId } from '../data/config';
export type Method = 'card' | 'transfer';
export type Customer = Record<'firstName'|'lastName'|'email'|'phone'|'state'|'city'|'address', string>;
export type OrderResult = { reference: string; total: number; authorizationUrl?: string };
export type PayStatus = 'paid' | 'pending' | 'failed';
export const API = (import.meta.env.VITE_ORDER_API ?? '').replace(/\/$/, '');

/** Contract: POST {API}/orders -> {reference,total,authorizationUrl?}. The server must price from productId. */
export async function createOrder(productId: ProductId, method: Method, customer: Customer, total: number): Promise<OrderResult> {
  if (!API) throw new Error('Online ordering is not live yet.');
  const res = await fetch(`${API}/orders`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ productId, method, customer }) });
  if (!res.ok) throw new Error('We could not place your order. Please try again.');
  const data = await res.json();
  if (data.total !== total) throw new Error('The price has changed. Refresh the page and try again.');
  return data;
}
/** Contract: GET {API}/verify?reference= -> {status}. Verified server-side with the gateway. */
export async function verifyPayment(reference: string): Promise<PayStatus> {
  const res = await fetch(`${API}/verify?reference=${encodeURIComponent(reference)}`);
  if (!res.ok) throw new Error('verify failed');
  return (await res.json()).status;
}
