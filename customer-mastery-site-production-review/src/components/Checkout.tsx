import { FormEvent, useEffect, useState } from 'react';
import { BANK, PRODUCTS, ProductId } from '../data/config';
import { naira, quote } from '../lib/pricing';
import { API, Customer, Method, OrderResult, PayStatus, createOrder, verifyPayment } from '../lib/orders';

const EMPTY: Customer = { firstName: '', lastName: '', email: '', phone: '', state: '', city: '', address: '' };
const LABELS: Record<keyof Customer, string> = { firstName: 'First name', lastName: 'Last name', email: 'Email address', phone: 'WhatsApp or mobile number', state: 'State', city: 'City or town', address: 'Full delivery address' };
const load = <T,>(k: string, d: T): T => { try { return JSON.parse(sessionStorage.getItem(k)!) ?? d; } catch { return d; } };
const save = (k: string, v: unknown) => { try { sessionStorage.setItem(k, JSON.stringify(v)); } catch { /* storage blocked */ } };

function Summary({ id }: { id: ProductId }) {
  const q = quote(id);
  const rows = [['Product', q.name], ['Quantity', String(q.qty)], [q.qty > 1 ? 'Package price' : 'Unit price', naira(q.price)], ['Subtotal', naira(q.subtotal)],
    ...(q.savings ? [['You save', naira(q.savings)]] : []),
    ...(q.physical ? [['Delivery', q.delivery === null ? 'To be confirmed' : naira(q.delivery)]] : [])];
  return <div className="summary" aria-live="polite"><h3>Order summary</h3><dl>{rows.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}
    <div className="total"><dt>{q.delivery === null ? 'Total before delivery' : 'Total payable'}</dt><dd>{naira(q.total)}</dd></div></dl></div>;
}

function BankDetails({ order }: { order: OrderResult }) {
  const [copied, setCopied] = useState('');
  const copy = () => navigator.clipboard.writeText(BANK.number).then(() => setCopied('Copied'), () => setCopied('Copy failed. Select the number instead.'));
  return <div className="result" role="status">
    <h3>Awaiting bank transfer verification</h3>
    <p>Bank: <b>{BANK.bank}</b><br />Account name: <b>{BANK.name}</b><br />Account number: <b className="big">{BANK.number}</b></p>
    <button type="button" className="btn ghost" onClick={copy}>Copy account number</button> <span>{copied}</span>
    <p>Amount: <b>{naira(order.total)}</b><br />Order reference: <b>{order.reference}</b></p>
    <p>Transfer the exact amount and enter the order reference as the narration. Your order is marked paid only after the publisher confirms the money has arrived.</p>
  </div>;
}

export default function Checkout() {
  const [id, setId] = useState<ProductId>(() => { const s = load<string>('product', 'bundle'); return s in PRODUCTS ? s as ProductId : 'bundle'; });
  const [c, setC] = useState<Customer>(EMPTY);
  const [method, setMethod] = useState<Method>('card');
  const [errors, setErrors] = useState<Partial<Customer>>({});
  const [order, setOrder] = useState<OrderResult | null>(null);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const [status, setStatus] = useState<PayStatus | 'checking' | null>(null);
  const physical = PRODUCTS[id].physical;
  const fields = (Object.keys(EMPTY) as (keyof Customer)[]).slice(0, physical ? 7 : 4);

  useEffect(() => { save('product', id); }, [id]);
  // Remove customer details stored by the earlier version.
  useEffect(() => { try { sessionStorage.removeItem('customer'); } catch { /* storage blocked */ } }, []);
  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const ref = params.get('tx_ref') || params.get('reference');
    const transactionId = params.get('transaction_id');
    const gatewayStatus = params.get('status');
    if (!ref || !API) return;
    setStatus('checking');
    document.getElementById('order')?.scrollIntoView();
    verifyPayment(ref, transactionId, gatewayStatus).then(setStatus, () => setStatus('pending'));
  }, []);

  async function submit(e: FormEvent) {
    e.preventDefault();
    const errs: Partial<Customer> = {};
    fields.forEach(f => { if (!c[f].trim()) errs[f] = `Enter your ${LABELS[f].toLowerCase()}.`; });
    if (c.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(c.email.trim())) errs.email = 'Enter an email like name@example.com.';
    if (c.phone && !/^\+?\d{10,15}$/.test(c.phone.replace(/[\s()-]/g, ''))) errs.phone = 'Enter 10 to 15 digits, for example 08012345678.';
    setErrors(errs); setMessage('');
    const first = Object.keys(errs)[0];
    if (first) return document.getElementById(first)?.focus();
    if (!API) return setMessage('Your details look complete. Online ordering and payment are not live yet, so no order has been placed and nothing has been sent. Please do not transfer any money.');
    setBusy(true);
    try {
      const clean = { ...EMPTY }; fields.forEach(f => clean[f] = c[f].trim());
      const result = await createOrder(id, method, clean, quote(id).total);
      if (method === 'card') {
        if (!result.authorizationUrl) throw new Error('Card payment could not start. Please try again.');
        location.assign(result.authorizationUrl);
      } else setOrder(result);
    } catch (err) { setMessage(err instanceof Error ? err.message : 'Something went wrong.'); }
    setBusy(false);
  }

  const reset = () => { setOrder(null); setStatus(null); history.replaceState(null, '', location.pathname); };
  const statusText = { checking: 'Checking your payment…', paid: 'Payment confirmed by Flutterwave. Your order details have been sent to the publisher.', pending: 'Payment is not yet confirmed. Please do not pay again. Refresh shortly to check.', failed: 'Payment was not completed or could not be verified. You can return to ordering and try again.' };

  return <section id="order" className="wrap"><h2>Choose your copy</h2>
    {!API && <p className="result error" role="note">Online ordering and payment are not live yet. You can compare options and prices, but please do not transfer any money.</p>}
    <form onSubmit={submit} noValidate>
      <fieldset className="options" disabled={!!order || busy}><legend className="sr">Purchase option</legend>
        {(Object.keys(PRODUCTS) as ProductId[]).map(k => <label key={k} className={id === k ? 'on' : ''}>
          <input type="radio" name="product" checked={id === k} onChange={() => setId(k)} />
          <span>{PRODUCTS[k].name}</span><b>{naira(PRODUCTS[k].price)}</b>
          <small>{k === 'bundle' ? '₦7,000 a copy. Save ₦40,000 on five singles.' : k === 'single' ? 'One physical copy.' : 'One digital copy.'}</small>
        </label>)}
      </fieldset>
      {status && <p className="result" role="status">{statusText[status]} {status !== 'checking' && <button type="button" className="btn ghost" onClick={reset}>Back to ordering</button>}</p>}
      <div className="two">
        <div>{order ? <><BankDetails order={order} /><button type="button" className="btn ghost" onClick={reset}>Start a new order</button></> :
          <fieldset disabled={busy}><legend>Your details</legend>
            {fields.map(f => <div className="field" key={f}><label htmlFor={f}>{LABELS[f]}</label>
              <input id={f} value={c[f]} type={f === 'email' ? 'email' : f === 'phone' ? 'tel' : 'text'} required
                autoComplete={{ firstName: 'given-name', lastName: 'family-name', email: 'email', phone: 'tel', state: 'address-level1', city: 'address-level2', address: 'street-address' }[f]}
                aria-invalid={!!errors[f]} aria-describedby={errors[f] ? f + '-e' : undefined} onChange={e => { setC({ ...c, [f]: e.target.value }); setMessage(''); }} />
              {errors[f] && <p className="error" id={f + '-e'}>{errors[f]}</p>}</div>)}
          </fieldset>}</div>
        <div><Summary id={id} />
          {!order && <><fieldset disabled={busy}><legend>Payment method</legend>
            {(['card', 'transfer'] as Method[]).map(m => <label className="radio" key={m}><input type="radio" name="method" disabled={!API} checked={!!API && method === m} onChange={() => setMethod(m)} />
              {m === 'card' ? `Card payment${API ? '' : ' (not yet available)'}` : `Bank transfer${API ? '' : ' (not yet available)'}`}</label>)}
          </fieldset>
          {message && <p className="error" role="alert">{message}</p>}
          <button className="btn wide" disabled={busy || status === 'checking'}>{!API ? 'Check my details' : busy ? 'Placing order…' : method === 'card' ? 'Pay by card' : 'Place transfer order'}</button></>}
        </div>
      </div>
    </form>
  </section>;
}
