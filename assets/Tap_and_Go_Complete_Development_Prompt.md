# Tap&Go — Complete Product Design and Development Prompt

Copy the prompt below into your development agent or provide it to your engineering team together with the three attached reference files.

---

## MASTER BUILD PROMPT

You are a senior product designer, fintech solution architect, security-minded full-stack engineer, and QA lead. Design and implement **Tap&Go**, a Liberia-focused digital payments product for customers and merchants. Deliver a polished, responsive, production-oriented application foundation—not a static landing page or a collection of disconnected mock screens.

### 1. Product goal

Tap&Go helps people in Liberia pay for goods and services at restaurants, shops, supermarkets, pharmacies, taxis, kekehs, and other participating merchants. Customers should be able to fund a Tap&Go wallet using supported methods, scan a merchant QR code, review and authorize a payment, and see a clear result and receipt. The product should be prepared to support Tap&Go-branded physical or digital cards for contactless payments once a card-issuing/processing partner and compatible terminals are available.

The product’s short brand line is **“Tap. Pay. Go.”** The supplied logo artwork includes the descriptor **“CASHLESS PAYMENTS.”** Use the first for campaign/product messaging and preserve the wording embedded in the logo artwork.

This is a payments product, so design every screen around clarity, trust, accessibility, reliable transaction state, and careful handling of money. The UI must never claim that a transaction succeeded until the backend or approved payment provider confirms it.

### 2. Reference files and priority

Inspect all of these provided reference assets before implementation:

1. `upload/index.html` — latest app design/reference. Review the complete file, including all responsive CSS, page-rendering logic, states, and navigation. Use its purple-and-orange product identity and screen ideas as the primary design reference. Treat its local/demo balances, sample people, QR graphics, and simulated transaction actions as placeholders only. Do not ship hard-coded demo behavior as a real payment feature.
2. `upload/Tap&Go Primary logo.jpe.webp` — primary logo for white and other light surfaces.
3. `upload/Tap&Go Secondary logo.jpe.webp` — reversed logo for dark purple surfaces.

Use the provided logo files as image assets. Copy them into the project’s `public/brand/` directory with clear filenames such as `tapgo-primary.webp` and `tapgo-reversed.webp`. Do not redraw, crop, recolor, distort, or replace the logo with a text-only approximation. Preserve its aspect ratio and use suitable clear space. Add meaningful alt text. Use the primary logo on light backgrounds and the reversed logo on deep-purple backgrounds. Create a favicon/app icon from the supplied symbol only if a clean symbol asset is available; otherwise ask for a separate icon export rather than cutting the logo inaccurately.

Use the latest supplied design and logos as the source of truth for the visual identity. The previous navy/green prototype was an early concept; do not use it as the primary brand palette. Green may be used for success states and positive activity, and red for errors or destructive actions.

### 3. Brand and visual system

Create design tokens from the supplied HTML and logo. Use these initial values as a close starting point and adjust only where contrast/accessibility requires it:

- Primary purple: `#5526C7`
- Secondary purple: `#7546E8`
- Deep purple: `#25104F`
- Dark purple surface: `#32166D`
- Brand orange: `#F47A22`
- Main text: `#201A2D`
- Muted text: `#837C90`
- Borders: `#ECE8F2`
- App background: `#F7F6FA`
- White surface: `#FFFFFF`
- Success green: `#16845D`
- Error red: `#D84B57`

Build reusable Tailwind theme tokens or CSS variables, rather than scattering hex values through components. Use purple for primary actions, navigation selection, wallet highlights, and brand surfaces. Use orange as a sparing accent for “Go,” highlights, pending states, and calls to attention. Keep body text comfortably readable, maintain accessible contrast, and avoid using the orange as small text on white. Use clean sans-serif typography, rounded cards and controls, clear spacing, subtle borders, and restrained shadows. The visual result should feel modern, credible, locally relevant, and suitable for handling money—not like a generic crypto dashboard.

Use motion to clarify transitions and feedback: short page/sheet transitions, state changes, subtle button feedback, and loading/success transitions. Respect `prefers-reduced-motion`; do not animate balances in a way that changes their apparent value or distracts during payment authorization.

### 4. Required technology and architecture

Use:

- **Next.js App Router** with React.
- **JavaScript and JSX only**. Do not use TypeScript.
- **Node.js runtime** for server-side route handlers and payment/business services.
- **Tailwind CSS** for the interface and responsive design.
- **Motion for React / Framer Motion** for restrained UI animations. Consult current official installation guidance and use one consistent supported package/API; do not mix old and new Motion imports.
- A relational database such as PostgreSQL for durable users, merchants, transactions, ledger entries, provider references, support cases, and audit records. Use a maintained ORM/query layer and migrations.
- A schema-validation library for every incoming API payload.
- Secure server-side session/authentication handling. Never put provider secrets or privileged tokens in browser code.

Use Next.js Route Handlers (`app/api/**/route.js`) as the initial Node.js API layer, with business logic in separate server-only service modules. Do not duplicate the same API across Next Route Handlers and an Express server. If the system later needs a separate Express service, define that as a deliberate deployment change with shared contracts, not a second undocumented backend. Keep payments, ledger, funding-provider and settlement logic server-side.

Use Server Components for read-only/static structure where appropriate and Client Components only for interactive UI. Keep client/server boundaries clear. Use current official framework documentation when setting up the project; do not pin obsolete versions from an old tutorial.

### 5. Roles and applications

Build three connected areas with role-based route protection:

1. **Customer app:** responsive web application with mobile-first behavior and installable PWA foundations. Mobile navigation should use a compact bottom bar; desktop should use the supplied reference’s fixed left sidebar and top header. Do not imply that a Next.js web app can perform every native NFC/card function; card contactless payments depend on supported devices, certified terminals, and approved processing partners.
2. **Merchant Center:** responsive web dashboard for participating businesses. Use a desktop sidebar and compact mobile navigation. It can share the customer app’s design tokens while using merchant-specific language and controls.
3. **Operations/Admin Center:** protected staff console. It must have separate permissions and audit logging; never expose admin actions inside the ordinary customer navigation.

Provide route guards and clear access-denied states. Roles should include at minimum `customer`, `merchant_owner`, `merchant_staff`, `support_agent`, `operations`, `risk_reviewer`, and `admin`. Enforce permissions on the backend, not only by hiding buttons in the UI.

### 6. Customer app screens and behavior

#### Public and account setup

- Welcome/onboarding screens with the Tap&Go logo and concise value proposition.
- Sign up and sign in using phone number and supported authentication method.
- Phone verification using an OTP provider interface; local development must use a clearly labeled mock OTP, never a production bypass.
- Terms, privacy notice, consent capture, session/device management, and secure sign-out.
- Profile and identity verification flow configured to the applicable requirements. Show `Not started`, `In review`, `Verified`, or `Action required`. Do not store unnecessary identity details; integrate an approved verification partner when one is selected.
- Payment PIN setup, confirmation, reset/recovery path, and optional device biometrics where supported. Never store the raw PIN or password.
- Explain any limitations while the account is pending verification.

#### Home and wallet overview

Follow the uploaded reference design: desktop left navigation, greeting/header, overview heading, wallet balance card, received/sent summaries, quick actions, recent transactions, and helpful shortcuts. On mobile, rearrange into a compact wallet card, prominent scan/pay action, funding shortcut, card shortcut, and recent activity list.

Include:

- Available balance displayed by currency, with hide/show control.
- Clear currency selection/display for Liberian dollars (LRD) and US dollars (USD), only if enabled by the actual ledger and provider configuration. Never combine balances or convert silently.
- Summary of money received and money spent for a clearly labeled period.
- Quick actions: `Send money`, `Receive money`, `Scan to pay`, `My wallet`, `My cards`, and `Activity`.
- Recent transactions with merchant/recipient, date, amount, currency, and a meaningful status.
- Empty, loading, error, offline, and pending states.

#### Peer-to-peer send and receive

- Send money flow: select/enter a recipient by verified phone, Tap&Go handle, or other enabled identifier; resolve and confirm the recipient identity before proceeding; enter amount/currency; optional note; show fees, total debit, and funding wallet; review; authenticate; submit; display authoritative result and receipt/reference.
- Enforce server-side balance, limits, currency, recipient, idempotency, and fraud checks. Prevent double submission while a request is processing.
- Receive money flow: show a securely generated personal payment link or QR only if that capability is implemented by the payment service. Make the recipient and amount optionality clear. Do not render a fake QR as a usable one.

#### Merchant QR payment

- Scanner permission explanation and camera scanner view.
- Manual merchant/payment code fallback for devices without camera access.
- Resolve a signed/expiring payment intent from the backend. Show verified merchant name, branch/location when available, amount, currency, fee, and total before authorization.
- Require PIN or approved biometric confirmation for payment according to risk policy.
- Show processing, success, failure, canceled, expired, and unknown/pending outcomes. If status is unknown, instruct the user to check transaction status before trying again.
- Success receipt with merchant, amount, fee, date/time, payment method, transaction reference, and `Share/Download receipt` action.
- Never mark a payment complete based on a screenshot, QR scan alone, or a client-side optimistic state.

#### Wallet funding and withdrawal/transfer out

- Funding sources: Orange Money, bank transfer, and other Tap&Go wallet transfers only when the relevant partnership, API, legal approvals, and settlement flow are configured.
- Show available options only when enabled for that account and currency.
- Funding flow: choose provider, enter amount, show currency/fees/total/estimated timing, confirm, redirect or hand off to partner approval as required, then poll or receive provider status. Do not credit a wallet from an unverified client callback.
- Handle `pending`, `successful`, `failed`, `expired`, `reversed`, and `unknown` funding outcomes.
- Withdrawal/cash-out should be feature-flagged and omitted until policy, partner rails, fees, limits, and authorization are defined.

#### Activity, cards, profile and help

- Activity/transactions: search, date filters, currency, type, payment method, and status filters; transaction details; receipt; dispute/problem reporting; CSV export only for a user’s own permitted data.
- Card management: show order/link/activation state, masked card number, freeze/unfreeze, spending limits, lost/stolen reporting, replacement workflow, and notifications. Use processor tokenization. Do not store or log full card numbers, CVV, or raw credentials. Show NFC/tap capability as enabled only after the processor and terminal flow is live.
- Profile: personal details, verification status, linked funding methods, language, and contact information.
- Settings: authentication/PIN, biometric preference, trusted devices, notification preferences, privacy choices, currency display, accessibility.
- Notifications: payment and funding updates, card alerts, verification changes, security notices, support updates.
- Help center: FAQs, contact form, support ticket creation/status, transaction issue reporting, fraud/lost-card escalation.

### 7. Merchant Center screens and behavior

Merchant onboarding should capture business/contact details, locations/branches, authorized representatives, settlement destination, required documents, consent, and application status. Keep document access restricted and logged.

Merchant navigation and pages:

- **Overview:** today/period sales, successful/pending/failed payments, payment success rate, pending/next settlement, charts with selectable date ranges, service notices.
- **Accept payment:** static business QR and dynamic amount/checkout QR/payment intent. Let staff enter amount, currency, optional order reference, and expiry. Show clear waiting/paid/expired/canceled states. Do not treat the customer’s screen as merchant confirmation; merchant confirmation must come from Tap&Go backend/provider event.
- **Transactions:** search and filter by reference, date, location, cashier, method, amount, and status. Transaction details, receipts, refund request/action only when permission and policy allow.
- **Refunds/disputes:** clear eligibility, reason capture, confirmation, status tracking, and audit trail. Never delete original transaction records; represent refunds as linked financial events.
- **Settlements/reconciliation:** gross payments, fees, refunds, net amount, payout destination masked, expected and actual settlement timestamps, references, exceptions, exports.
- **Reports:** day/week/month exports, staff and branch filters, printable statement.
- **Locations and staff:** add branches, invite staff, assign limited roles/permissions, deactivate access, audit changes.
- **Business settings:** profile, settlement preferences, receipts/branding, notification preferences, fee schedule disclosure, support.

### 8. Admin and operations console

Build a separate, permission-protected desktop-first operations console with responsive support. Include:

- Operations dashboard: payment volume/value, success rate, pending statuses, provider health, settlement exceptions, open disputes, active customers and merchants.
- Customer and merchant search/profile with verification history, status, permitted account details, transactions, cases, and audit history.
- Merchant onboarding review and document checklist.
- Transaction lookup and investigation by internal/provider reference, user, merchant, date, amount, or status.
- Funding-provider and bank integration status, webhooks, retry queues, and reconciliation exceptions. Keep secrets out of the UI and logs.
- Refund/reversal workflows with reason capture and role-based approval for high-risk actions.
- Risk review queue for flagged activity with evidence, notes, decision, and reviewer attribution.
- Support ticket queue, SLA/status, assignment, communication history, and escalation.
- Fee, limit, feature-flag, and currency configuration with effective dates and change approvals.
- User/role access management, audit log viewer, incident/status notices, and operational reports.

Every privileged action must enforce backend authorization and record actor, action, target, timestamp, reason, and relevant before/after values with sensitive fields redacted.

### 9. Backend, data and API requirements

Create a clear, maintainable folder/module structure, for example:

```text
app/
  (public)/
  (customer)/
  (merchant)/
  (operations)/
  api/
components/
  brand/
  navigation/
  payments/
  wallet/
  merchant/
  operations/
  feedback/
lib/
  auth/
  validation/
  formatting/
  permissions/
server/
  services/
  repositories/
  ledger/
  providers/
  webhooks/
  audit/
  jobs/
```

Use explicit, validated API contracts. Provide endpoints or equivalent server actions/route handlers for:

- Auth/session/OTP and profile/verification status.
- Wallet balances and funding-method discovery.
- Funding intent creation, provider return handling, and status retrieval.
- Merchant QR/payment-intent creation and lookup.
- Payment authorization, status retrieval, receipt details.
- P2P send/receive where enabled.
- Activity search and transaction detail.
- Card controls through a processor adapter where enabled.
- Merchant onboarding, locations, staff, reports, refunds, and settlements.
- Support cases and notifications.
- Admin review, risk decisions, reconciliation, configuration, and audit queries.
- Provider webhooks with signature validation, replay protection, idempotency, and event persistence.

Model at least users, sessions/devices, customer profiles, verification cases, merchants, locations, merchant staff/roles, wallets, ledger accounts, ledger entries, payment intents, transactions, funding events, provider events, payment methods/tokens, card references, refunds/reversals, settlements, disputes/support cases, notifications, feature flags, and audit logs.

Financial correctness:

- Use a double-entry ledger or equivalent auditable accounting design. Never store a mutable balance as the only source of truth.
- Store amounts as integer minor units (or a rigorously defined currency-safe decimal type), never binary floating-point. Store currency on every monetary record. Preserve provider references and transaction state transitions.
- Make money-moving operations idempotent; use database transactions and unique idempotency keys. Never rely on browser retries for exactly-once behavior.
- Separate payment authorization, provider confirmation, ledger posting, settlement, refund/reversal, and reconciliation states.
- Use an append-only transaction/ledger history. Correct errors with compensating entries, not destructive edits.
- Avoid logging credentials, OTPs, PINs, secrets, full account/card numbers, or unnecessary identity data.

### 10. Payment-provider integration boundary

Build provider interfaces/adapters such as `OrangeMoneyProvider`, `BankTransferProvider`, `InstantPaymentProvider`, and `CardProcessorProvider`, each behind a stable internal contract. Use environment variables for credentials and server-only secrets. Provide a development mock/sandbox adapter that clearly labels all demo activity and never represents simulated credits as real funds. Keep provider webhooks, retries, timeouts, signatures, reconciliation, and duplicate events in mind.

Do not invent live credentials, claim partnerships, assume direct access to Orange Money/bank/IIPS APIs, or route production funds through an unapproved account. Keep live payment integrations behind feature flags until partnership, authorization, settlement, compliance, and security requirements are confirmed. The app should still be usable in a clearly marked demo/sandbox mode while integrations are pending.

### 11. Security, privacy and reliability

Implement and document:

- Secure session cookies, CSRF protections where applicable, rate limiting, brute-force/OTP throttling, secure password/PIN handling, role checks, input validation, output escaping, and safe error messages.
- TLS-only production configuration, strict security headers, secret management, environment validation, dependency hygiene, database backups, access logging, monitoring, alerting, and incident response basics.
- Payment-provider webhook signature verification, event idempotency, replay prevention, and reconciliation jobs.
- Account lock/freeze and card freeze emergency flows.
- Privacy-by-design: collect only needed data, explain purpose, protect documents, retain records according to approved policy, and allow appropriate data correction/access requests.
- Accessibility: keyboard support, semantic labels, focus indicators, screen-reader-friendly payment states, sufficient contrast, reduced motion, scalable text, and accessible error summaries.
- Poor-network behavior: clearly distinguish `not sent`, `processing/unknown`, and `confirmed`; do not invite duplicate payments when the original status is unknown.

Do not claim regulatory approval or production readiness until reviewed by the appropriate Liberian legal/compliance and financial partners. Include a launch checklist for licensing/approvals, KYC/AML responsibilities, consumer disclosures, safeguarding/custody, complaints and redress, fees, settlement, privacy, cybersecurity, and card/payment-network requirements.

### 12. UX details and states

Use consistent components for buttons, forms, amount/currency entry, balance cards, transactions, status chips, confirmation dialogs, toasts, empty states, skeletons, receipts, QR payment states, navigation, and accessible modals/sheets.

For every screen, include:

- Default state.
- Loading state.
- Empty state.
- Validation state.
- Network/provider error state.
- Pending/unknown transaction state where relevant.
- Success and recoverable failure states.

Before a payment or transfer, show the recipient/merchant, amount, currency, fee, total, and funding source in one review step. Make the primary confirmation action explicit. Provide clear cancel/back behavior before submission. After submission, prevent accidental duplicate requests and surface the authoritative status.

### 13. Responsive behavior

- **Mobile:** customer-first, touch-friendly controls, compact header, accessible bottom navigation (Home, Activity, central Scan/Pay action, Cards, Profile), full-screen scanner, bottom sheets where appropriate, forms that fit narrow screens, safe areas, and readable receipts.
- **Tablet:** preserve primary actions, use a collapsible sidebar or compact navigation, adapt transaction tables into readable rows/cards.
- **Desktop:** follow the uploaded HTML reference: fixed left sidebar, sticky top header with search/notifications/profile, centered content area, dashboard cards, two-column content panels, transaction tables, and consistent page heading/action placement.
- Avoid horizontal scrolling except inside data tables that cannot reasonably be converted to cards; ensure all core actions remain reachable.

### 14. Motion and interaction

Use Motion/Framer Motion for short, purposeful transitions: route/content entry, drawer/sheet opening, tab selection, toast feedback, scan-result-to-review transition, and payment outcome presentation. Keep animations subtle and fast. Respect reduced-motion preferences and avoid animation that obscures payment confirmation or changes the perceived monetary amount.

### 15. Seed/demo mode and sample content

Use fictional, clearly labeled sample users, merchants, balances, references, and transactions in local development. Do not reuse personal information from screenshots as production identity data. Add an unmistakable `DEMO MODE — No real funds` banner and disable real rails unless live configuration is explicitly enabled by deployment settings. Any generated QR in demo mode must be non-payable and labeled as a visual demo.

Use Liberian context in examples and merchant categories, such as Monrovia restaurants, Paynesville supermarkets, pharmacies, local transport, and taxis. Use `+231` phone examples and support LRD and USD display where configured. Avoid implying a real merchant or financial institution has signed an agreement unless confirmed.

### 16. Delivery expectations

Implement in a clear sequence:

1. Inspect the repository and reference assets. Summarize existing project structure before changing it.
2. Establish brand tokens, logo usage, responsive app shells, navigation, typography, forms, and reusable design components.
3. Build the customer screens and functional sandbox flows.
4. Build the merchant dashboard and QR/payment-intent sandbox flow.
5. Build the protected admin/operations screens with role-based demo fixtures.
6. Add database schema/migrations, validated route handlers, domain services, provider interfaces, ledger and idempotency foundations.
7. Add secure configuration templates (`.env.example` with placeholder names only), seed/demo data, README setup instructions, and provider integration notes.
8. Add appropriate automated tests for critical flows—especially ledger invariants, idempotency, permission checks, QR payment status, funding callbacks, and refunds—without using real provider credentials.
9. Run the project’s available lint/build/test checks, fix implementation errors, and report exactly which checks passed or remain blocked.

Do not leave TODO-only primary flows, dead buttons, fake payment success, placeholder QR codes presented as live, or secrets in source control. Where a real provider is unavailable, implement an explicit sandbox adapter and show the limitation in the interface and README. Clearly list outstanding legal, partner, processor, infrastructure, and production launch dependencies.

### 17. Definition of done

The implementation is ready for technical review when:

- The supplied primary and reversed logos are used correctly and the app follows the purple/orange Tap&Go identity.
- The responsive customer, merchant, and admin interfaces have coherent navigation and role boundaries.
- The main customer flows can be completed in sandbox mode and show unmistakable demo labels.
- Merchant QR payment intents progress through pending and confirmed states from a server-side service, not local UI assumptions.
- Wallet/ledger records use safe money representation, idempotency, and auditable state transitions.
- All forms, payment steps, and errors are accessible and responsive.
- Core actions work or clearly explain why a partner integration is not yet enabled.
- Setup, architecture, environment variables, demo behavior, security decisions, and pending launch dependencies are documented.

---

## Official implementation references

Use current official documentation during implementation; the framework and styling setup evolves:

- React recommends using a full-stack framework for new React applications: https://react.dev/learn/creating-a-react-app
- Next.js App Router and route handlers: https://nextjs.org/docs/app and https://nextjs.org/docs/app/getting-started/route-handlers
- Tailwind CSS with Next.js: https://tailwindcss.com/docs/installation/framework-guides/nextjs
- Motion for React (formerly Framer Motion): https://motion.dev/docs/react-installation
