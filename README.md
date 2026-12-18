# FloffyBonny storefront

## Local development

Use Node.js 22.5 or newer. Copy `.env.example` to `.env` for the WhatsApp number. Keep your Paystack test key and a private admin password in `.dev.vars`; both files are ignored by Git.

```powershell
npm install
Copy-Item .env.example .env
Copy-Item .dev.vars.example .dev.vars
npm run dev
```

The local Vite server runs the payment and admin APIs and stores records in `.local/admin.sqlite`. Visit `/admin` to sign in. Local records stay on this computer; they are separate from production data.

## Admin dashboard on Cloudflare Pages

The `/admin` dashboard tracks paid sales, payment and delivery status, customers, and inventory. Paystack orders are recorded automatically and marked paid after verification. Add confirmed WhatsApp orders manually from the dashboard.

1. Create a Cloudflare D1 database.
2. Run `migrations/0001_admin.sql` against it.
3. In the Pages project settings, add a D1 binding named `DB` and select that database.
4. Add `ADMIN_PASSWORD` as an encrypted secret in Pages **Settings > Variables and Secrets**.
5. Keep `PAYSTACK_SECRET_KEY` as an encrypted Pages secret.
6. In the Paystack dashboard, set the webhook URL to `https://YOUR_STORE_DOMAIN/api/paystack/webhook` so successful payments are recorded even if a customer closes the return page.

Cloudflare documents [Pages D1 bindings](https://developers.cloudflare.com/pages/functions/bindings/) and [encrypted secrets](https://developers.cloudflare.com/pages/functions/bindings/#secrets). Never use a `VITE_` prefix for secrets.

## Deploy to Cloudflare Pages

1. Set build command to `npm run build` and output directory to `dist`.
2. Ensure the `functions/` directory is at the Pages project root.
3. Add the `DB` binding and encrypted `ADMIN_PASSWORD` and `PAYSTACK_SECRET_KEY` before deployment.
4. Redeploy after changing bindings or secrets.

## Where to edit

- Product prices: `shared/pricing.js`
- Admin and payment APIs: `functions/api/`
- Admin screen: `src/pages/Admin.jsx`
- Database schema: `migrations/0001_admin.sql`
- Brand and store details: `src/config.jsx`
- Policy text: `src/pages/Info.jsx`

Website payment covers the product subtotal; delivery fees are recorded separately. Inventory starts as “not counted.” Enter actual quantities from the admin Inventory tab.
