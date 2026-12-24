# Stage 1 test report, 24 December 2026

Stage 1 is a review website. It does not take orders or payments.

## Passed
- `npm ci` from the lock file, `tsc --noEmit`, production build, `npm audit` (0 vulnerabilities)
- 179 automated checks in headless Chromium at 320, 390, 768 and 1366 px: images, anchors, every visible CTA, sticky button visibility, all three products and totals, address fields, required/email/phone validation, disabled payment methods, no bank number or order reference on screen, FAQ open/close, storage holds product only, refresh, fake `?reference=` link, GET requests only, no console errors, title in capitals, no horizontal overflow
- Development server responds; no audiobook text in source; no secret keys or unfinished markers found
- Screenshots reviewed at 390 and 1366 px

## Failed and fixed
- Vite 5.4.11 and its esbuild had known development-server vulnerabilities: upgraded to Vite 6.4.6
- Full title appeared only in images and in mixed case in text: added in capitals
- FAQ had "will be added here" placeholder wording; footer had an empty line

Also added: blank favicon (avoids a missing-file request) and mobile scroll room for the sticky button.

## Failed and unresolved
None found. In the first run, Google Fonts requests failed because the test machine could not reach Google; later runs substituted an empty stylesheet.

## Not tested
- Real phones, Safari, Firefox, screen readers, Lighthouse performance
- Appearance with the real Google Fonts (screenshots used fallback fonts)
- GitHub push and Vercel deployment
- Live-order paths (submission, card return, bank details screen, copy button): switched off until Stage 2
- Lint: not configured
