# Tap&Go — Product Requirements Document (PRD)

**Version:** 1.1.1.0 · **Status:** Sandbox → production readiness track · **Date:** 2026-12-07
**Tagline:** Tap. Pay. Go. · **Market:** Liberia (Monrovia, Paynesville, beyond)

---

## 1. Vision & problem
People in Liberia pay at restaurants, shops, supermarkets, pharmacies, taxis and
kekehs daily, mostly in cash. Tap&Go gives customers a wallet and merchants a
simple QR acceptance flow so payments are **fast, confirmed and receipted** —
never reliant on screenshots or trust-me screens.

## 2. Goals & non-goals
**Goals:** (1) wallet funding in LRD/USD, (2) merchant QR payments confirmed
server-side, (3) P2P send/receive, (4) merchant dashboard + settlements,
(5) operations console with auditability, (6) delightful, trustworthy UX.
**Non-goals (for now):** live card tap (needs processor/terminal certification),
cash-out (needs policy + rails), lending, crypto anything.

## 3. Personas & roles
| Role | Description | Key surfaces |
|---|---|---|
| `customer` | Wallet holder (e.g. Hawa, Monrovia) | Home, Send, Scan, Wallet, Cards, Activity, Profile, Help |
| `merchant_owner` / `merchant_staff` | Business accepting QR payments | Overview, Accept payment, Transactions, Settlements, Team, support chat |
| `support_agent` / `operations` / `risk_reviewer` / `admin` | Tap&Go staff | Ops dashboard, lookup, onboarding review, risk queue, support queue, audit log |

Role enforcement is **server-side** (API returns 403); UI guards are convenience only.

## 4. Experience requirements
### 4.1 Splash & brand
- On app load: deep-purple splash with the **secondary (reversed) transparent logo**,
  animated "TAP. PAY. GO." tagline, footer "© 2026 Tap&Go. All Rights Reserved."
  and "Version 1.1.1.0". Fades out; once per session; respects reduced-motion.
- Brand palette: purple `#5526C7/#7546E8`, deep `#25104F`, orange accent `#F47A22`.
- Logos are **transparent-background** artwork placed without plates; primary
  (dark) on light surfaces, reversed (white) on purple/dark surfaces.
- Marketing banners appear **only** where they serve the page (landing, sign-in,
  merchant/ops dashboard illustrations, card artwork). No decorative banners
  inside customer flows (home, scan, wallet, receive, profile).

### 4.2 Navigation & topbar (all workspaces)
- Desktop fixed sidebar; mobile bottom bar with central Scan action (customer).
- Topbar: **profile dropdown** (Profile · Settings · Log out), **theme control**
  (Light/Dark, applies instantly app-wide, remembered per device), and
  **notifications** (live-polled; tapping one marks it read and navigates to the
  relevant section immediately).
- Dark mode must restyle every surface (cards, headers, inputs, tables, modals).

### 4.3 Customer journeys
1. **Onboard:** sign in with phone + OTP; set PIN; see verification status.
2. **Fund:** Orange Money / bank (sandbox adapters) in LRD or USD — separate
   wallets, never auto-converted; credit only after signed provider webhook.
3. **Pay a merchant:** scan QR (or type code) → server resolves signed, expiring
   intent → review merchant/amount/fee/total → PIN → confirmed receipt.
   Processing/unknown states must warn against double-paying.
4. **Send/receive:** resolve verified handle/phone → amount + fee preview → PIN →
   receipt. Receive via demo QR/link with clear optionality.
5. **Manage:** activity search/filters/CSV, dispute a payment, card freeze/limits,
   profile & security settings, help centre with ticket tracking.

### 4.4 Merchant journeys
Onboarding review → Accept payment (dynamic amount QR with live
waiting→paid/expired states; static business card) → transactions & refund
requests (linked events, never deletions) → settlements (gross − fees − refunds
= net, per currency) → team/roles. **Floating support chat** on merchant
dashboard; confirmation always from backend events, never the customer's screen.

### 4.5 Operations journeys
Dashboard KPIs + provider health; transaction investigation; merchant onboarding
decisions; risk queue with notes & attribution; support queue with SLA states;
full audit log (actor, action, target, timestamp, reason; secrets redacted).

## 5. Money & safety invariants (must hold at all times)
- Amounts are **integer minor units**; currency stored on every record.
- Balances are **derived from an append-only double-entry ledger** — never a
  mutable balance field; corrections are compensating entries.
- Money-moving operations are **idempotent** (unique keys; replays never re-post).
- PINs/passwords stored only as salted hashes; PII minimised.
- Webhooks are **signature-validated** before any credit; wallets are never
  credited from browser callbacks.
- A payment shows "confirmed" **only** after the server posts ledger entries.

## 6. Real-time requirements
- Cross-user propagation via the shared Neon-backed state: a customer payment
  flips the merchant's code to *paid* (poll ≤2s), fires merchant + customer
  notifications (poll ≤4s, badge counts), and appears in ops queues/audit.
- Notifications are actionable: click → navigate to the exact section.
- No stale balances after mutations; each page re-reads authoritative API state.

## 7. Receipt requirement
Every completed transaction produces a **unique, attractive receipt**:
branded header (transparent reversed logo on deep purple, DEMO badge in
sandbox), prominent total, confirmed status, itemised rows (amount, fee,
method, date, reference), perforation divider, QR + barcode of the reference,
and footer tagline. Actions: **Share**, **Download** (styled standalone HTML),
**Print**. Preview and download must match.

## 8. Platforms & deployment
- **Frontend:** Vercel (Next.js App Router, JavaScript/JSX only).
- **Backend/DB:** Neon Postgres via `@neondatabase/serverless`; tables
  `app_state` (seeded sandbox state, JSONB) and `app_events`; production
  relational model in `db/schema.prisma`. `DATABASE_URL` is server-only env.
- **Sandbox now:** in-browser demo labelled "DEMO MODE — No real funds" until
  rails are live; feature flags gate bank funding & card tap.

## 9. Success metrics (sandbox exit criteria)
- Payment happy-path (create intent → authorize → confirmed receipt) works
  end-to-end across two browser contexts in <10s.
- Idempotent replay, wrong-PIN and bad-signature paths provably post nothing.
- Zero decorative-banner clutter in customer flows; theme + notifications
  verified in both modes; Lighthouse-grade responsiveness on mobile.

## 10. Launch dependencies (blockers to real money)
Liberian licensing & compliance review; KYC/AML & safeguarding arrangements;
Orange Money & bank partner contracts/sandbox credentials; card
issuing/processor + terminal certification; OTP/SMS & notification providers;
identity-verification partner; fee/limit policy sign-off; pen-test; backups &
monitoring. Until these close, Tap&Go remains an explicitly labelled sandbox.
