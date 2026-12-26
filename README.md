# The Coffee Lab — Astoria, NYC

A full storefront site for **The Coffee Lab**, 34-20 31st Ave, Astoria, NY. It is a Next.js static site with a real café film in the hero, a classic printed-menu page, live offers, a cart/checkout demo and a demo staff dashboard.

- **Live site (Vercel):** https://the-coffee-lab-orcin.vercel.app
- **Mirror:** https://costa-coffee-live-6ip0n0.freebuff.site
- **Source:** https://github.com/mahmoud-atya/the-coffee-lab
- **Staging/preview:** https://costa-coffee-live-6ip0n0-preview.freebuff.site

## What is inside

| Area | Details |
| --- | --- |
| Home | 6-second looping storefront film (muted, inline), brand rail, live open/closed state, offer cards, ritual steps, top sellers slider |
| Menu | Classic printed-menu layout: cover, chapters with ornamented headings, dot-leader rows with photo cameos, underline search, 154 items |
| Offers | Book an offer / pick up / sit in, WhatsApp booking, offer details |
| Order | Cart, bag drawer, pickup details, demo checkout stored in `localStorage` |
| Dashboard | Demo staff dashboard: menu, offers, orders, settings (`/dashboard`) |
| Other | Gallery, Visit/locations, Story, Reserve, branded 404, sitemap |

All data is demo data. It lives in the browser under `localStorage` keys `lab-store-v3` and `lab-dash-auth`. No database, no server, no real payments.

**Demo dashboard login:** `demo@thecoffeelabnyc.com` / `coffeelab123`

## Stack

- Next.js 16 (App Router, static export) + React 19 + TypeScript
- Tailwind CSS 4
- GSAP + ScrollTrigger for scroll motion, Lenis for smooth desktop scrolling
- lucide-react icons
- Real client photos in `public/lab/` (no AI images). Logo is used as-is.

## Run locally

```bash
npm install
npm run dev        # http://localhost:3000
npm run typecheck
```

## Build a static site

```bash
STATIC_EXPORT=1 npm run build   # writes ./out
```

`next.config.ts` turns on `output: "export"` and `trailingSlash` only when `STATIC_EXPORT=1`.

## Project layout

```
app/                 routes, layout, global CSS
components/pages/    page-level components (home, menu, offers, dashboard…)
components/site/     header, footer, cart UI, GSAP/Lenis motion root
components/ui/       small UI pieces (marquee, offer card, icons…)
lib/                 seed data, types, store, site constants
public/lab/          client photos, storefront film (1080p + 720p), poster
```

## Credits

Designed & developed by **Mahmoud Atya Kasem**.

Menu and product photography belongs to The Coffee Lab, Astoria.
