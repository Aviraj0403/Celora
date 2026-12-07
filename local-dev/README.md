# Celora on this machine

Everything here is local: local MongoDB, local API, no live SMS, mail, payments or couriers.
Needs the sibling folders `central-ecommerce` and `central-ecommerce-admin` (with `npm install` done) and Redis
running on port 6379.

## Start (one terminal each, from the `Celora` folder)

    node local-dev/db.mjs       # MongoDB on 27018 (first run downloads MongoDB, about 800 MB)
    node local-dev/api.mjs      # API on 1005
    node local-dev/onboard.mjs  # first time only: superadmin, Celora tenant, sample catalogue
    npm run dev                 # storefront
    node local-dev/admin.mjs    # admin panel

| What | Address |
| --- | --- |
| Storefront | http://celora.localhost:5174 (use this name, not `localhost`: the tenant is chosen by it) |
| Store admin | http://localhost:5173 |
| Platform superadmin | http://localhost:5173/superadmin/login |

Logins are generated into `local-dev/.secrets.json` (not committed). The store admin is asked to change the
password at first sign-in. Data is kept in `local-dev/.data`; delete that folder to start over.

## Before going live

1. Create the Celora tenant in the production superadmin panel with the real domain and its own database name.
2. Add Celora's Razorpay, Cloudinary, SMS and mail credentials to that tenant.
3. Fill store settings: legal name, support email and phone, address, social links.
4. Set `VITE_API_BASE_URL` and the Firebase variables in the hosting provider.
5. Replace sample products and placeholder photos; have the policy pages reviewed.
6. Cosmetics selling in India carries labelling and licensing duties (CDSCO / Legal Metrology): confirm them with
   an advisor before launch.

Do not run `onboard.mjs` or `seed-catalog.ts` against a live database; the seed script refuses non-local addresses.

## Live store: project 00005

- The API picks the store from the site's domain. Register every host the shop uses (`celora.in`, and `www.celora.in` if used) on the tenant in superadmin.
- `npm run build` reads `.env.production`, so the build talks to the live API even with `.env.local` present.
- Razorpay webhook URL: `https://apicrm.jdinfotechsolutions.in/v1/api/razorpay/webhook/00005`
- The local copy of the tenant also uses ID 00005. Local scripts never touch the live database.
