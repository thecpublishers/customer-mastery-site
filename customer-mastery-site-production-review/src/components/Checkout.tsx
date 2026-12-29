import { FormEvent, useEffect, useState } from 'react';
import { BANK, PRODUCTS, ProductId } from '../data/config';
import { naira, quote } from '../lib/pricing';
import { API, Customer, Method, OrderResult, PayStatus, createOrder, verifyPayment } from '../lib/orders';

const EMPTY: Customer = { firstName: '', lastName: '', email: '', phone: '', state: '', city: '', address: '' };
const LABELS: Record<keyof Customer, string> = { firstName: 'First name', lastName: 'Last name', email: 'Email address', phone: 'WhatsApp or mobile number', state: 'State', city: 'City or town', address: 'Full delivery address' };
const load = <T,>(k: string, d: T): T => { try { return JSON.parse(sessionStorage.getItem(k)!) ?? d; } catch { return d; } };
const save = (k: string, v: unknown) => { try { sessionStorage.setItem(k, JSON.stringify(v)); } catch { /* storage blocked */ } };
const STATES = ['Abia','Adamawa','Akwa Ibom','Anambra','Bauchi','Bayelsa','Benue','Borno','Cross River','Delta','Ebonyi','Edo','Ekiti','Enugu','Gombe','Imo','Jigawa','Kaduna','Kano','Katsina','Kebbi','Kogi','Kwara','Lagos','Nasarawa','Niger','Ogun','Ondo','Osun','Oyo','Plateau','Rivers','Sokoto','Taraba','Yobe','Zamfara','Federal Capital Territory (FCT)'];
const NORTH_CENTRAL = ['FCT','ABUJA','FEDERAL CAPITAL TERRITORY','BENUE','KOGI','KWARA','NASARAWA','NIGER','PLATEAU'];
function deliveryEstimate(state: string) { const normalized = state.trim().toUpperCase().replace(/\s+STATE$/, '').replace(/\s*\(FCT\)$/, ''); return NORTH_CENTRAL.includes(normalized) ? '5 days' : '10 days'; }

function Summary({ id, quantity, state }: { id: ProductId; quantity: number; state: string }) {
  const q = quote(id, quantity);
  const rows: [string, string][] = [['Format', q.name], ['Quantity', String(q.qty)], ['Product subtotal', naira(q.subtotal)], ['VAT (7.5%)', naira(q.vat)]];
  if (q.savings) rows.push(['Bundle savings', naira(q.savings)]);
  if (q.physical) rows.push(['Delivery', 'FREE nationwide'], ['Estimated delivery', state ? deliveryEstimate(state) : '5 days (Abuja/North Central) or 10 days (other states)']);
  return <div className="summary" aria-live="polite"><h3>Order summary</h3><dl>{rows.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}
    <div className="total"><dt>Total payable</dt><dd>{naira(q.total)}</dd></div></dl></div>;
}

function BankDetails({ order }: { order: OrderResult }) {
  const [copied, setCopied] = useState('');
  const copy = () => navigator.clipboard.writeText(BANK.number).then(() => setCopied('Copied'), () => setCopied('Copy failed. Select the number instead.'));
  return <div className="result" role="status">
    <h3>Awaiting bank transfer verification</h3>
    <p>Bank: <b>{BANK.bank}</b><br />Account name: <b>{BANK.name}</b><br />Account number: <b className="big">{BANK.number}</b></p>
    <button type="button" className="btn ghost" onClick={copy}>Copy account number</button> <span>{copied}</span>
    <p>Amount: <b>{naira(order.total)}</b><br />Order reference: <b>{order.reference}</b></p>
    <p>Your order remains pending until the publisher confirms receipt of the transfer.</p>
  </div>;
}

export default function Checkout() {
  const [id, setId] = useState<ProductId>(() => load<string>('product', 'paperback') === 'ebook' ? 'ebook' : 'paperback');
  const [quantity, setQuantity] = useState(1);
  const [c, setC] = useState<Customer>(EMPTY);
  const [method, setMethod] = useState<Method>('card');
  const [errors, setErrors] = useState<Partial<Customer>>({});
  const [order, setOrder] = useState<OrderResult | null>(null);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const [status, setStatus] = useState<PayStatus | 'checking' | null>(null);
  const physical = PRODUCTS[id].physical;
  const fields = (Object.keys(EMPTY) as (keyof Customer)[]).slice(0, physical ? 7 : 4);
  const q = quote(id, quantity);

  useEffect(() => { save('product', id); }, [id]);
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
    if (!API) return setMessage('Online ordering is not enabled on this deployment.');
    setBusy(true);
    try {
      const clean = { ...EMPTY }; fields.forEach(f => clean[f] = c[f].trim());
      const result = await createOrder(id, id === 'ebook' ? 1 : quantity, method, clean, q.total);
      if (method === 'card') {
        if (!result.authorizationUrl) throw new Error('Card payment could not start. Please try again.');
        location.assign(result.authorizationUrl);
      } else setOrder(result);
    } catch (err) { setMessage(err instanceof Error ? err.message : 'Something went wrong.'); }
    setBusy(false);
  }

  const reset = () => { setOrder(null); setStatus(null); history.replaceState(null, '', location.pathname); };
  const statusText = { checking: 'Checking your payment…', paid: 'Payment confirmed by Flutterwave. Your order details have been sent to you and the publisher.', pending: 'Payment is not yet confirmed. Please refresh shortly to check.', failed: 'Payment was not completed or could not be verified. You can return to ordering and try again.' };

  return <section id="order" className="wrap"><h2>Choose your copy</h2>
    <form onSubmit={submit} noValidate>
      <fieldset className="options" disabled={!!order || busy}><legend className="sr">Book format</legend>
        {(Object.keys(PRODUCTS) as ProductId[]).map(k => <label key={k} className={id === k ? 'on' : ''}>
          <input type="radio" name="product" checked={id === k} onChange={() => { setId(k); setQuantity(1); }} />
          <span>{PRODUCTS[k].name}</span><b>{k === 'paperback' ? 'From ₦15,000' : naira(quote('ebook').total)}</b>
          <small>{k === 'paperback' ? 'Quantity discounts apply from five copies. Free nationwide delivery.' : 'Digital edition.'}</small>
        </label>)}
      </fieldset>
      {id === 'paperback' && <div className="field quantity-field"><label htmlFor="quantity">Number of paperback copies</label>
        <input id="quantity" type="number" min="1" max="100" step="1" value={quantity} disabled={!!order || busy} onChange={e => setQuantity(Math.max(1, Math.min(100, Number(e.target.value) || 1)))} />
        <small>1–4: ₦15,000 each. 5: ₦35,000 total. Each additional copy from 6: ₦7,000.</small>
      </div>}
      {status && <p className="result" role="status">{statusText[status]} {status !== 'checking' && <button type="button" className="btn ghost" onClick={reset}>Back to ordering</button>}</p>}
      <div className="two">
        <div>{order ? <><BankDetails order={order} /><button type="button" className="btn ghost" onClick={reset}>Start a new order</button></> :
          <fieldset disabled={busy}><legend>Your details</legend>
            {fields.map(f => <div className="field" key={f}><label htmlFor={f}>{LABELS[f]}</label>
              {f === 'state' ? <select id="state" value={c.state} required autoComplete="address-level1"
                aria-invalid={!!errors.state} aria-describedby={errors.state ? 'state-e' : undefined}
                onChange={e => { setC({ ...c, state: e.target.value }); setMessage(''); }}>
                <option value="">Select state or FCT</option>
                {STATES.map(state => <option key={state} value={state}>{state}</option>)}
              </select> : <input id={f} value={c[f]} type={f === 'email' ? 'email' : f === 'phone' ? 'tel' : 'text'} required
                autoComplete={{ firstName: 'given-name', lastName: 'family-name', email: 'email', phone: 'tel', city: 'address-level2', address: 'street-address' }[f]}
                aria-invalid={!!errors[f]} aria-describedby={errors[f] ? f + '-e' : undefined} onChange={e => { setC({ ...c, [f]: e.target.value }); setMessage(''); }} />}
              {errors[f] && <p className="error" id={f + '-e'}>{errors[f]}</p>}</div>)}
          </fieldset>}</div>
        <div><Summary id={id} quantity={quantity} state={c.state} />
          {!order && <><fieldset disabled={busy}><legend>Payment method</legend>
            {(['card', 'transfer'] as Method[]).map(m => <label className="radio" key={m}><input type="radio" name="method" disabled={!API} checked={!!API && method === m} onChange={() => setMethod(m)} />
              {m === 'card' ? `Card payment${API ? '' : ' (not yet available)'}` : `Bank transfer${API ? '' : ' (not yet available)'}`}</label>)}
          </fieldset>
          {message && <p className="error" role="alert">{message}</p>}
          <button className="btn wide" disabled={busy || status === 'checking'}>{!API ? 'Ordering unavailable' : busy ? 'Placing order…' : method === 'card' ? 'Pay by card' : 'Place transfer order'}</button></>}
        </div>
      </div>
    </form>
  </section>;
}
