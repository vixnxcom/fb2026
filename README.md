# VeriluxHub storefront (Phase 1)

## Run locally
    npm install
    cp .env.example .env      # add the WhatsApp number
    npm run dev

## Deploy to Cloudflare Pages
1. Push this folder to a GitHub repository.
2. Cloudflare dashboard > Workers & Pages > create a Pages project from that repository.
3. Build command `npm run build`, output directory `dist`.
4. Add the environment variable `VITE_WHATSAPP_NUMBER` (e.g. 2348012345678), then deploy.
Changing the variable needs a new deployment. Page routes work without extra redirect rules.

## Where to edit
- Prices and stock: `src/catalog.ts`
- Brand, email, social links, announcement: `src/config.ts`
- Policy text (drafts, confirm before launch): `src/pages/Info.tsx`
- Product photo: put it in `public/` and set `image: '/drive.jpg'` in `src/catalog.ts`

## Not built yet
Supabase, Paystack, order emails, admin dashboard, analytics.
