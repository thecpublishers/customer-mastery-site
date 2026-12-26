# CUSTOMER MASTERY UNLEASHED — AxonBooks sales page

## Run
Node 20+. `npm ci`, `npm run dev`, `npm run build` (output in `dist/`).

## Current implementation
- Vercel serverless routes: `api/orders.ts`, `api/verify.ts`, `api/webhook.ts`.
- Flutterwave Standard hosted checkout; the server determines all prices and verifies transaction ID, signed order reference, amount, currency and final status.
- Resend sends order-created, paid, failed and cancelled notifications to `talk2thecservices@gmail.com`.
- No Supabase or database. Email is the primary order record. This means there is no separate durable order store; keep the publisher mailbox accessible and backed up.
- Bank transfers remain pending until the publisher manually confirms receipt.
- A signed reference carries the product code and a server-generated nonce. This permits amount verification without storing order records; it does not provide a full order-management ledger or reliable reconciliation for email delivery failures.
- Resend idempotency keys reduce duplicate notifications for repeated sends, but without a database there is no complete event ledger.

## Preview environment variables
Configure these in Vercel for **Preview only** while testing. Do not add test credentials to Production:
- `VITE_ORDER_API=/api`
- `FLW_SECRET_KEY` — Flutterwave test secret key
- `FLW_WEBHOOK_SECRET_HASH` — the webhook secret hash configured in Flutterwave test settings
- `RESEND_API_KEY` — Resend API key
- `RESEND_FROM_EMAIL` — sender address from a domain verified in Resend

The notification recipient is fixed in the server code as `talk2thecservices@gmail.com`. The sender domain must be verified with Resend. Do not commit any API keys or secret hashes.

## Flutterwave preview setup
1. Use the Flutterwave test secret key only.
2. Once the preview deployment is ready, configure the test webhook URL as `https://YOUR-PREVIEW-HOST/api/webhook` and set the same webhook secret hash in Vercel Preview environment variables.
3. Enable webhook retries in the Flutterwave test settings.
4. Run test transactions only. Confirm the order-created email, successful payment email, failed/cancelled status, and the verified amount/currency/reference.
5. Do not enable live keys, production checkout, or public ordering until the authorised company account owner approves and delivery fee, delivery process, e-book fulfilment, refund policy and privacy notice are confirmed.

## Pricing
- One paperback: NGN 15,000
- Five paperbacks: NGN 35,000
- E-book: NGN 10,000
- Delivery remains “to be confirmed” and is not included in these test amounts.

## Vercel
Project: `customer-mastery-site`. Root directory: `customer-mastery-site-production-review`. Framework: Vite. Build command: `npm run build`. Output: `dist`.
