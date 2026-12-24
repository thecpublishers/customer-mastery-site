# CUSTOMER MASTERY UNLEASHED — AxonBooks sales page

## Run
Node 18+. `npm install`, `npm run dev`, `npm run build` (output in `dist/`).

## Edit
- Prices, bank, delivery fee, contacts: `src/data/config.ts`
- Author, FAQ, copy: `src/data/content.ts`, `src/components/Sections.tsx`
- Images: `public/images/cover.jpg`, `mockup.jpg`

## Current status
The frontend is a review build. Ordering and payment must remain disabled until the backend is implemented and fully tested. Do not accept real orders or ask customers to transfer money before launch approval.

## Approved identity
- Brand: AxonBooks
- Book attribution: CUSTOMER MASTERY UNLEASHED — Distributed by AxonBooks
- Author: Dr. Oluwakemi Abudu

## Planned lightweight Stage 2 (no Supabase)
- Use Vercel serverless functions for order creation and payment verification.
- Use Flutterwave for card checkout; verify transactions server-side and validate amount, currency and transaction status.
- Send order and payment-status notifications to the publisher's designated email. Email is the primary order record; no database or admin dashboard is planned.
- Keep Flutterwave secret credentials and email-provider credentials in Vercel environment variables. Never place secrets in frontend code or GitHub.
- Provide a signed Flutterwave webhook for payment events, with duplicate-event handling and clear pending/paid/failed notifications.
- Keep bank-transfer orders pending until the publisher manually confirms receipt. Do not treat a submitted form or uploaded transfer claim as proof of payment.
- Derive product prices on the server from the approved product catalogue; never trust the amount submitted by the browser.

## Still required before implementation and launch
- Publisher notification email address.
- Flutterwave secret key, added directly to Vercel environment variables by the account owner (not pasted into chat or committed to GitHub).
- Email delivery method/provider credentials, configured securely.
- Confirm delivery fee, delivery coverage and timing, e-book delivery process, refund policy and privacy notice.
- Test-mode checkout and webhook tests, followed by a review before enabling live payments.

## Vercel
Project: `customer-mastery-site`. Root directory: `customer-mastery-site-production-review`. Framework: Vite. Build command: `npm run build`. Output: `dist`.
