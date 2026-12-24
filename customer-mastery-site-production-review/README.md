# CUSTOMER MASTERY UNLEASHED: sales page

## Run
Node 18+. `npm install`, `npm run dev`, `npm run build` (output in `dist/`).

## Edit
- Prices, bank, delivery fee, contacts: `src/data/config.ts` (the bundle wording in `Checkout.tsx`, `Sections.tsx` and `content.ts` states prices too)
- Author, FAQ, copy: `src/data/content.ts`, `src/components/Sections.tsx`
- Images: `public/images/cover.jpg`, `mockup.jpg`

## Status: stage 1 (frontend only)
Online ordering and payment are not live. Both payment methods are disabled, bank details are hidden and no order references are created. Customer details stay in page memory only; sessionStorage holds just the selected product. Leave `VITE_ORDER_API` empty when deploying. **Do not take orders until stage 2 is done.** `.env.example` server variables are reserved for stage 2.

## Stage 2 (not yet written)
- `api/orders`: validate input, price from productId, save to Supabase, initialise Paystack with amount in kobo (total × 100) and a callback to this page
- `api/verify` and a signed webhook: check status, amount and currency before marking paid
- Database schema with order and payment statuses, and protected admin verification of transfers
- Only then set `VITE_ORDER_API=/api`

## GitHub
1. Unzip into a new folder named `customer-mastery-site`, separate from the Thec website. `package.json` must be at its top level.
2. On GitHub, create an empty repository `customer-mastery-site` (no README).
3. In the folder: `git init`, `git add .`, `git commit -m "Stage 1 review site"`, `git branch -M main`, `git remote add origin https://github.com/<your-account>/customer-mastery-site.git`, `git push -u origin main`.

## Vercel
1. Add New, Project, then import `customer-mastery-site` (do not select the existing Thec website project).
2. Framework: Vite. Root directory: repository root. Build: `npm run build`. Output: `dist`.
3. Add no environment variables; `VITE_ORDER_API` stays unset. Deploy.
4. Open the deployed address and confirm the "not live yet" notice and disabled payment methods.

## Publisher approval before launch
- Grandmother story wording; the three disconnection explanations; other page copy written for this site
- Author biography (shortened from the supplied back cover)
- "Order" button labels while ordering is not live

## Needed before public launch
- Publisher email and phone (`PUBLISHER` in `src/data/config.ts`)
- Delivery fee, areas and timing; e-book delivery method
- Refund and privacy policies
- Public domain (for an absolute social-sharing image URL in `index.html`)
- Stage 2: Supabase and Paystack credentials (server side only), transfer approver
