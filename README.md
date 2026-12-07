# Tap&Go — Tap. Pay. Go.

Liberia-focused cashless payments: customer wallet app, Merchant Center, and a
permission-protected Operations console. **Sandbox build** — every balance,
transfer and QR is demo data behind a `DEMO MODE — No real funds` banner.
No payment is ever marked confirmed by the browser; the server ledger decides.

## Run it

```bash
npm install
npm run dev        # http://localhost:3000  (landing)
npm run build      # production build check
npm test           # ledger / idempotency / PIN unit tests (node --test)
```

No database or env vars are required for the sandbox (in-memory store).
Copy `.env.example` for production-shaped config. See `db/schema.prisma`
for the PostgreSQL model to migrate to.

## Demo personas & flows

| Persona | Entry | Role (server-checked) |
|---|---|---|
| Customer — Hawa Kromah | landing → “Open demo wallet”, or `/sign-in` | `customer` |
| Merchant — Café Grand Bassa owner | landing → Merchant demo | `merchant_owner` |
| Operations — Demo agent | landing → Operations demo | `support_agent` |

- **Payment PIN (sandbox): `2580`** — verified server-side against a salted hash.
- **OTP:** `/sign-in` requests a mock code; in sandbox the code is shown on
  screen and labelled. Production must send via an OTP provider and never return it.
- **Customer flows:** Home (LRD/USD wallets, hide/show), Send (resolve → review →
  PIN → receipt), Receive (demo QR + link), Scan to pay (camera preview + manual
  code + demo merchant codes, processing/unknown states), Wallet funding
  (Orange Money sandbox via signed webhook), Activity (filters, receipt,
  dispute, CSV), Cards (freeze/limits), Profile, Help (FAQs + tickets).
- **Merchant flows:** Overview, Accept payment (dynamic QR intent with live
  waiting→paid polling + static business card), Transactions + refund requests,
  Settlements, Locations & staff invites.
- **Ops flows:** dashboard + provider health, transaction lookup, merchant
  onboarding review, risk queue decisions, support queue, audit log.
  Ops/merchant APIs reject wrong demo roles with `403` (enforced server-side).

## Brand assets (`public/brand/`)

Supplied artwork, optimized to WebP — originals untouched in `assets/`, plus
full-size copies in `public/brand/*-original.webp`. Logo files were mapped by
their *actual appearance* (verified by pixel sampling): the file named
“Secondary” is the dark-on-light artwork and the file named “Primary” is the
white-on-purple artwork, so:

| File | Used on |
|---|---|
| `tapgo-primary.webp` (dark on light) | white/light surfaces, auth, headers |
| `tapgo-reversed.webp` (white on purple) | deep-purple sidebars/footers |
| `banner-cafe.webp` | landing hero + merchants section, Scan page, merchant overview |
| `banner-card.webp` | landing cards section, Cards page, Home promo, Receive |
| `banner-everyday.webp` | landing hero, sign-in panel, wallet, profile, merchant overview |
| `bg-dark.webp` | wallet balance card, sidebars, scan view, footer |
| `bg-light.webp` | landing + sign-in page backgrounds |

Logo trimming removed only near-uniform empty margins (with padding kept);
artwork, aspect ratio and colours are unchanged. Ask the brand owner for a
standalone app-icon/symbol export before using a cropped icon. Favicon/manifest
currently use the full primary logo.

## Architecture

```
app/            App Router pages (JS/JSX only) + api/**/route.js (Node runtime)
components/     brand · navigation shells · ui primitives · payments/Receipt · Qr
lib/            format (integer minor-unit money), validation (zod), demo session
server/         store (seed + double-entry ledger), payments services, http helpers
db/             schema.prisma (production PostgreSQL model)
tests/          node:test suites for money invariants
```

Money rules: integer minor units everywhere, currency on every record,
balances derived from append-only ledger entries, idempotency keys on
money-moving calls, provider webhooks HMAC-validated before any credit.
Feature flags (`FEATURE_*`) keep bank funding and card tap off until partners
are approved. The client never fabricates a “success” state.

## Outstanding before production (launch dependencies)

- Liberian licensing/compliance review; KYC/AML responsibilities; consumer
  disclosures; safeguarding/custody arrangements; complaints & redress process.
- Signed partnerships & sandbox→live credentials for Orange Money, bank rails
  (and any instant-payment scheme); settlement accounts and reconciliation ops.
- Card issuing/processing partner, tokenisation, PCI scope, and certified
  contactless terminals before enabling tap.
- Identity-verification partner selection; OTP/SMS provider; push notifications.
- PostgreSQL deployment (run `db/schema.prisma`), backups, monitoring/alerting,
  secret management, penetration test, and load/chaos testing for webhooks.
- Brand owner to confirm logo file naming (primary/secondary appear swapped)
  and supply a dedicated app-icon export.

## v1.1.1.0 update — Neon + Vercel, real-time UX
- **Backend/DB:** Neon Postgres (`DATABASE_URL`) via `@neondatabase/serverless`.
  Tables `app_state` (JSONB sandbox state) + `app_events`, created/seeded by
  `scripts/setup-db.mjs` or automatically on first request. Without
  `DATABASE_URL` the app falls back to in-memory state (tests/local).
- **Frontend:** Vercel (`vercel.json`). Set `DATABASE_URL` in Vercel env.
- **Real-time:** merchant codes poll intent status (paid flips live);
  topbar notifications poll every 4s and navigate on click; merchant/ops
  support chat polls; every mutation emits notifications + audit entries.
- **Topbar (all users):** profile dropdown (Profile · Settings · Log out),
  notification centre with unread badge, and Light/Dark theme toggle that
  restyles the whole app instantly (persisted per device).
- **Splash:** reversed logo + animated "TAP. PAY. GO." + "© 2026 Tap&Go.
  All Rights Reserved." / "Version 1.1.1.0" on load (once per session).
- **Logos are transparent-background** (bg keyed out by flood fill from the
  supplied artwork; `*-original.webp` keeps the untouched plates).
- **Receipts** redesigned: branded header, total, perforation, QR + barcode,
  Share / Download (styled HTML) / Print.
- Product requirements: see `docs/PRD.md`.

# t-g
