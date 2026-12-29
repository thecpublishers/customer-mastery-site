import type { ProductId } from '../data/config';
export type Method = 'card' | 'transfer';
export type Customer = Record<'firstName'|'lastName'|'email'|'phone'|'state'|'city'|'address', string>;
export type OrderResult = { reference: string; total: number; authorizationUrl?: string };
export type PayStatus = 'paid' | 'pending' | 'failed';
export const API = (import.meta.env.VITE_ORDER_API ?? '').replace(/\\/$/, '');
export async function createOrder(productId: ProductId, quantity: number, method: Method, customer: Customer, total: number): Promise<OrderResult> {
  if (!API) throw new Error('Online ordering is not enabled on this deployment.');
  const res = await fetch(`${API}/orders`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ productId, quantity, method, customer }) });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || 'We could not place your order. Please try again.');
  if (data.total !== total) throw new Error('The price has changed. Refresh the page and try again.');
  return data;
}
export async function verifyPayment(reference: string, transactionId: string | null, gatewayStatus: string | null): Promise<PayStatus> {
  const query = new URLSearchParams({ reference });
  if (transactionId) query.set('transaction_id', transactionId);
  if (gatewayStatus) query.set('gateway_status', gatewayStatus);
  const res = await fetch(`${API}/verify?${query.toString()}`);
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || 'Payment verification is temporarily unavailable.');
  return data.status;
}
