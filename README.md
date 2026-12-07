# Celora Storefront

*Glow, in your own shade.*

React 19 + Vite + Tailwind CSS 4 storefront for Celora, an Indian beauty and cosmetics store (makeup, lips, skincare,
haircare, fragrance). It talks to the multi-tenant commerce API; the tenant is resolved by the backend from the request
`Origin`.

## Stack
React, React Router 7 (route-level lazy loading), TanStack Query, Redux Toolkit + redux-persist (cart only),
Axios, react-hot-toast, Tailwind CSS, Firebase Auth (Google sign-in), Razorpay Checkout.

## Setup
```bash
npm ci
cp .env.example .env.local   # fill in the values (see below)
npm run dev                  # http://localhost:5174 (strict port)
npm run build                # production build in dist/
npm run lint
```

## Local onboarding
See local-dev/README.md

## Environment variables
See `.env.example` for every `VITE_*` variable (names and placeholders only). Notable points:
- Firebase web keys are public identifiers; restrict the API key by HTTP referrer in Google Cloud.
- The Razorpay public key id is returned by the API at checkout. Never place a Razorpay secret in a `VITE_*` var.
- The backend resolves the tenant from the request `Origin`. `VITE_TENANT_ID` (DEV-only) sends `x-tenant-id`, which the
  backend honours only for signed-in platform superadmins; production builds never send it.
- Store name, support email, phone, address and social links come from the tenant's public settings, with optional
  `VITE_STORE_*` / `VITE_SOCIAL_*` fallbacks. Contact details that are not configured are hidden, so set them before
  go-live.

## Checkout and pricing
The server is the source of truth for prices, coupon discount, shipping and total. Checkout calls
`POST /orders/quote`, shows the server numbers, blocks payment when the quote reports `issues`, and handles
`409 OUT_OF_STOCK`. The client never sends prices or totals.

## Authentication storage
The httpOnly cookie is the primary credential. A Bearer fallback token (for browsers that block third-party
cookies) is kept in `sessionStorage`. Personal data is not persisted by redux-persist.

## Legal pages
Privacy, Terms, Cancellation & Refund and Shipping policies live in `src/pages/legal`; the shopper-facing returns,
shipping and FAQ pages are in `src/pages/details`. They are generic templates and must be reviewed by a lawyer and
adapted before go-live. Keep the returns rules consistent across all of them.

## Photography
The photos are placeholders; see `CREDITS.md`.

## Deployment
`npm run build` writes a static site to `dist/` (`vercel.json` is included). This copy has no CI/CD workflow.

## SEO note
The app is a client-rendered SPA. `usePageMeta` sets title, description, canonical, Open Graph and JSON-LD at runtime,
but crawlers that do not run JavaScript only see the defaults in `index.html`. Prerendering or SSR is the follow-up.
