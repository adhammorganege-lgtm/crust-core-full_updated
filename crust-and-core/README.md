# Crust & Core
Requires Node 20.9 or newer (Next.js 16, React 19). `npm install` → `npm run dev` (dev) · `npm run build && npm start` (production). Deploys as-is on Vercel.
- Products, descriptions, images: `data/products.ts` (images in `public/images`). Add a flavor = add one object.
- Prices, shipping wording and payments: see "Online payments" below.
- Orders are placed on the site with online payment (see "Online payments" below).
- Set `NEXT_PUBLIC_SITE_URL` for the sitemap.

## Owner dashboard (`/admin`)
Live visitors, unique visitors for **Today**, **Lifetime** (since your first visit was recorded) or any From–To range (up to 2 years; the chart is daily up to ~3 months, then weekly, then monthly automatically), what people click, flavor leaderboard, order funnel, sources/devices/cities, busiest hours. Arabic / English toggle, CSV export.

**Set up**
1. `ADMIN_PASSWORD` — your dashboard password (see `.env.example`; on Vercel: Project → Settings → Environment Variables). Optional `ADMIN_SECRET` = any long random string.
2. **Storage (required on Vercel):** add a free **Upstash Redis** (Vercel → Storage → Upstash Redis) — it sets `KV_REST_API_URL/TOKEN` automatically. Or set `UPSTASH_REDIS_REST_URL/TOKEN` yourself. Without it, data lives in `.data/analytics.json` (fine for `npm run dev` or your own server, **lost on Vercel**).
3. Open `/admin`, sign in. Your own visits are never counted while you're signed in (sign in once on each device you browse from).

**How it counts**
- *Live now* = visitors whose open tab pinged in the last 45 s (ping every 15 s, only while the tab is visible).
- *Unique visitor* = random ID in the browser's localStorage. A *visit* ends after 30 min idle. No cookies, names, phones or IPs are stored. Bots are ignored. Same person on phone + laptop = 2 visitors.
- Days/hours use `TIMEZONE` in `lib/constants.ts` (Africa/Cairo). Weekly buckets start on Saturday.
- *Engaged visit* = 2+ pages, a click, or 10+ s on the page (opposite of a bounce).
- Country/city come from the host's geo headers (Vercel / Cloudflare). Elsewhere they show as unknown.
- *Orders* = payments confirmed by the payment gateway. *Checkouts started* = people who reached the payment page.

**Naming what gets tracked:** every link/button click is recorded automatically as `Section › Label`. Put `data-zone="Name"` on a section and `data-track="Label"` on an element to control the name (`data-fn="add"` marks add-to-order for the funnel). Wrap anything in `data-notrack` to skip it.
Files: `components/analytics/Tracker.tsx`, `lib/track.ts`, `lib/analytics/*`, `app/api/*`, `components/admin/*`.

### Orders, alerts and reports (in the dashboard)
- **Order book:** every customer who reaches the payment page creates an order marked *Awaiting payment*. It becomes **Paid** only when the payment gateway confirms the money (so unpaid attempts never count as sales). You then mark it **Shipped** and **Delivered**. Each order shows the customer's name, phone (tap to call), email, governorate, address and note. Revenue excludes shipping.
- **Prices** are set in the dashboard (Orders tab → Prices). They are the prices customers see and are charged. A flavor with no price can't be ordered.
- **Abandoned carts / unpaid checkouts**, flavors ordered together, orders per source/device, campaign link generator, exit pages, scroll depth, loading speed.
- **Count my visits:** menu toggle; turn it on while testing so your own visits count, off afterwards.
- **Order alerts:** menu toggle; beeps (and shows a browser notification) when an order is **paid** while the dashboard is open.
- **Email alerts + weekly summary (optional):** create a free Resend key, then set `RESEND_API_KEY`, `OWNER_EMAIL` and `CRON_SECRET`. You get an email with the customer's details when an order is paid. `vercel.json` sends the weekly report every Saturday.
- Not included: Google search keywords (needs Google Search Console).

## Online payments (Paymob)
Checkout is **online payment only** (cards and mobile wallets): there is no cash on delivery. The total shown and paid **excludes shipping**, and the customer must tick a box confirming that (wording: `SHIPPING_NOTE_EN/AR` in `lib/constants.ts`).

1. Create a Paymob account and, in its dashboard, create **online card** (and wallet) payment integrations. Copy the integration IDs, your **secret key**, **public key** and **HMAC secret**.
2. Put them in `.env.local` / Vercel environment variables: `PAYMOB_SECRET_KEY`, `PAYMOB_PUBLIC_KEY`, `PAYMOB_INTEGRATION_IDS` (comma separated), `PAYMOB_HMAC_SECRET`, and `SITE_URL` (your public address, e.g. `https://yourshop.com`).
3. Don't enable any cash/"pay on delivery" integration in `PAYMOB_INTEGRATION_IDS`; only the IDs you list are offered.
4. **Test mode:** without the Paymob variables, `npm run dev` shows a fake payment page (TEST MODE) so you can try the whole flow. On a production build with no Paymob keys, checkout is switched off.
5. Payments are confirmed by Paymob's signed callback (`/api/payments/paymob`) and by the signed redirect back to `/order/complete/...`. The server recomputes the total from your prices, checks the signature and that the amount paid matches, and counts each payment once. Your site must be reachable from the internet for the callback (on localhost only the redirect can confirm).
6. Refunds are done from the Paymob dashboard. Before going live, add your own privacy policy / terms pages (Paymob usually asks for them); the checkout stores the customer's name, phone, email and address.

### Dashboard layout
Four tabs: **Overview** (live, visitors chart + calendar, key numbers, funnel, busiest days/hours, flavors, sources, cities), **Orders** (order book, pairs, prices), **Marketing** (sources/devices, campaign link), **Behaviour** (clicks, exits, scroll, speed, weekly heatmap). Every card has a **?** button that explains in plain language how it works and what it is for (English and Arabic: texts in `components/admin/help.ts`).

## Our Story page
The five chapters live in `data/story.ts` (edit the text there). Each chapter has two photo slots. Add your photos to `public/images/story/` named `1-a`, `1-b`, `2-a`, `2-b` … `5-a`, `5-b` (`.jpg`, `.png`, `.webp` or `.avif`; portrait photos work best, about 4:5 for the "a" photo and 3:4 for the "b" photo). They appear automatically after the next build/refresh. A slot without a photo is simply hidden on the live site, and shown as a labelled placeholder (with the photo brief) while running `npm run dev`.

## Flavor "worlds" (the home screen and product pages)
Each flavor is its own world: background colour, a giant word behind the brownie, floating ingredients, and the **Build your box** panel (choose pieces, mix flavors, see your total, check out). Edit each flavor in `data/products.ts`: `tone` (background colour, matched to the photo's edge so it blends), `fg` ("light" or "dark" text), `accent` (tagline colour), `word` (the giant word), `tagline`, and `floaters` (which ingredient drawings float around it; the drawings are in `components/universe/Art.tsx`). Use `tone` close to the photo's background colour. The cart is shared between the showcase, menu cards, nav bag and the order page.
Other new pieces: `components/universe/` (Showcase, MenuCards, IngredientRail, Marquee, World), the glass nav in `components/layout/Nav.tsx`, the intro in `Preloader.tsx`. The Anton font (headlines) is loaded in `app/layout.tsx`.
