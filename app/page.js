'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import Link from 'next/link';
import { motion, AnimatePresence } from 'motion/react';
import {
  ScanLine, ShieldCheck, Zap, Store, CreditCard, ArrowRight, BadgeCheck, Smartphone,
  UtensilsCrossed, ShoppingCart, Pill, CarTaxiFront, ShoppingBag, Wrench, Eye, EyeOff,
  CheckCircle2, QrCode, Landmark, Lock, ScrollText, ChevronDown, Wallet, Send, ReceiptText,
  Building2, Gauge, FileCheck2, BellRing,
} from 'lucide-react';
import { LogoPrimary, LogoReversed, DemoBanner } from '../components/brand/Brand.jsx';
import { Button } from '../components/ui.jsx';
import { setPersona, PERSONAS, cn } from '../lib/utils.js';
import { ThemeFlipButton } from '../components/navigation/TopBar.jsx';
import { formatMoney } from '../lib/format.js';

const ROLE_ROUTES = { customer: '/home', merchant_owner: '/merchant', support_agent: '/ops' };

const fadeUp = {
  initial: { opacity: 0, y: 24 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: '-60px' },
  transition: { duration: 0.5, ease: 'easeOut' },
};

function Kicker({ children, light = false }) {
  return (
    <p className={cn('inline-flex items-center gap-2 rounded-full border px-3.5 py-1 text-[11px] font-extrabold uppercase tracking-[.18em]',
      light ? 'border-white/25 bg-white/10 text-white' : 'border-primary/20 bg-primary/5 text-primary')}>
      {children}
    </p>
  );
}

/* ---------------- Hero phone mockup (interactive) ---------------- */
function PhoneMockup() {
  const [currency, setCurrency] = useState('LRD');
  const [hidden, setHidden] = useState(false);
  const balances = { LRD: 1245000, USD: 23840 };
  const sym = currency === 'LRD' ? 'L$' : '$';
  return (
    <div className="relative mx-auto w-[300px] sm:w-[330px]">
      {/* backdrop banner card */}
      <div className="absolute -left-10 top-10 hidden w-56 -rotate-6 overflow-hidden rounded-3xl shadow-pop sm:block" aria-hidden>
        <Image src="/brand/banner-everyday.webp" alt="" width={1800} height={600} className="aspect-[3/1] w-full object-cover" />
      </div>
      {/* phone */}
      <motion.div
        animate={{ y: [0, -8, 0] }} transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut' }}
        className="relative overflow-hidden rounded-[2.6rem] border-[6px] border-deep bg-white shadow-pop">
        <div className="flex items-center justify-between px-5 pt-3 text-[10px] font-bold text-muted">
          <span>9:41</span><span className="h-4 w-16 rounded-full bg-deep" aria-hidden /><span>5G ▂▄▅</span>
        </div>
        <div className="px-5 pb-5 pt-2">
          <div className="flex items-center gap-2.5">
            <span className="grid h-9 w-9 place-items-center rounded-full bg-primary text-xs font-extrabold text-white">HK</span>
            <span><span className="block text-[11px] text-muted">Good day,</span><span className="block text-sm font-extrabold text-ink">Hawa Kromah</span></span>
            <span className="ml-auto rounded-full bg-orange-50 px-2 py-0.5 text-[9px] font-extrabold text-accent">DEMO</span>
          </div>

          <div className="bg-art-dark mt-4 rounded-3xl p-4 text-white">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-[9px] font-extrabold uppercase tracking-[.18em] text-white/60">Available balance</p>
                <p className="mt-1 text-[26px] font-extrabold leading-none">{hidden ? '••••••' : formatMoney(balances[currency], currency)}</p>
              </div>
              <button onClick={() => setHidden((h) => !h)} aria-label={hidden ? 'Show balance' : 'Hide balance'} className="grid h-8 w-8 place-items-center rounded-full bg-white/15 hover:bg-white/25">
                {hidden ? <Eye size={15} /> : <EyeOff size={15} />}
              </button>
            </div>
            <div className="mt-3 flex gap-1.5" role="tablist" aria-label="Demo currency">
              {['LRD', 'USD'].map((c) => (
                <button key={c} role="tab" aria-selected={currency === c} onClick={() => setCurrency(c)}
                  className={cn('rounded-full px-3 py-1 text-[11px] font-bold transition', currency === c ? 'bg-accent text-white' : 'bg-white/15 text-white/85 hover:bg-white/25')}>
                  {c === 'LRD' ? 'L$ · LRD' : '$ · USD'}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-4 grid grid-cols-4 gap-2 text-center">
            {[
              { icon: ScanLine, label: 'Scan', hot: true }, { icon: Send, label: 'Send' },
              { icon: QrCode, label: 'Receive' }, { icon: Wallet, label: 'Wallet' },
            ].map((a) => (
              <span key={a.label} className="flex flex-col items-center gap-1.5">
                <span className={cn('grid h-11 w-11 place-items-center rounded-2xl', a.hot ? 'bg-accent text-white shadow-sm' : 'bg-appbg text-primary')}><a.icon size={19} /></span>
                <span className="text-[10px] font-bold text-ink">{a.label}</span>
              </span>
            ))}
          </div>

          <div className="mt-4 space-y-2.5 border-t border-line pt-3.5">
            {[
              ['Café Grand Bassa', 'QR payment · confirmed', '-185000', 'text-ink'],
              ['Fatu Kamara', 'Money received', '+450000', 'text-success'],
            ].map(([n, d, amt, cls]) => (
              <div key={n} className="flex items-center gap-2.5">
                <span className="grid h-8 w-8 place-items-center rounded-full bg-primary/5 text-[11px] font-extrabold text-primary">{n[0]}</span>
                <span className="flex-1"><span className="block text-xs font-bold text-ink">{n}</span><span className="block text-[10px] text-muted">{d}</span></span>
                <span className={cn('text-xs font-extrabold', cls)}>{amt.startsWith('+') ? '+' : ''}{formatMoney(Number(amt), currency)}</span>
              </div>
            ))}
          </div>
          <p className="mt-3 text-center text-[9px] text-muted">Try the currency + eye buttons — this mock is live</p>
        </div>
      </motion.div>

      {/* floating confirmation chips */}
      <motion.div animate={{ y: [0, 7, 0] }} transition={{ duration: 4.2, repeat: Infinity, ease: 'easeInOut' }}
        className="absolute -right-4 top-16 flex items-center gap-2 rounded-2xl bg-white px-3.5 py-2.5 shadow-pop sm:-right-12">
        <CheckCircle2 size={20} className="text-success" />
        <span><span className="block text-[11px] font-extrabold text-ink">Payment confirmed</span><span className="block text-[10px] text-muted">TXN-2026-…884120</span></span>
      </motion.div>
      <motion.div animate={{ y: [0, -6, 0] }} transition={{ duration: 4.8, repeat: Infinity, ease: 'easeInOut' }}
        className="absolute -left-3 bottom-24 flex items-center gap-2 rounded-2xl bg-deep px-3.5 py-2.5 text-white shadow-pop sm:-left-10">
        <QrCode size={19} className="text-accent" />
        <span><span className="block text-[11px] font-extrabold">QR paid</span><span className="block text-[10px] text-white/65">Café Grand Bassa · L$1,850.00</span></span>
      </motion.div>
    </div>
  );
}

/* ---------------- FAQ ---------------- */
const FAQS = [
  { q: 'Is this real money?', a: 'No — this is a fully working sandbox. Every balance, transfer and QR is demo data behind the DEMO MODE banner. Live rails unlock after Liberian licensing, partner and processor approvals.' },
  { q: 'When is a payment actually complete?', a: 'Only when the Tap&Go server confirms it and posts to the ledger — never from a screenshot or the payer’s screen alone. You’ll always see merchant, amount, fee and total before confirming with your PIN.' },
  { q: 'Can I hold both LRD and USD?', a: 'Yes. They live in separate wallets and are never blended or silently converted — the currency is shown on every balance, fee and receipt.' },
  { q: 'Does tap-to-pay with the card work yet?', a: 'Card controls (freeze, limits, alerts) work today in the sandbox. Contactless tapping lights up only after the card processor and merchant terminals are certified — we won’t claim it before then.' },
];

function Faq() {
  const [open, setOpen] = useState(0);
  return (
    <div className="mx-auto max-w-3xl divide-y divide-line rounded-[2rem] border border-line bg-white shadow-card">
      {FAQS.map((f, i) => (
        <div key={f.q}>
          <button onClick={() => setOpen(open === i ? -1 : i)} aria-expanded={open === i} className="flex w-full items-center justify-between gap-3 px-6 py-5 text-left font-bold text-ink">
            {f.q}<ChevronDown size={19} className={cn('shrink-0 text-primary transition-transform', open === i && 'rotate-180')} />
          </button>
          <AnimatePresence initial={false}>
            {open === i && (
              <motion.p initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.25 }}
                className="overflow-hidden px-6 pb-5 text-sm leading-relaxed text-muted">
                {f.a}
              </motion.p>
            )}
          </AnimatePresence>
        </div>
      ))}
    </div>
  );
}

/* ---------------- Page ---------------- */
export default function LandingPage() {
  const router = useRouter();
  const enter = (role) => { setPersona(role); router.push(ROLE_ROUTES[role]); };

  return (
    <div className="bg-art-light min-h-dvh">
      <DemoBanner />

      {/* Sticky glass header */}
      <header className="sticky top-0 z-40 border-b border-line/70 bg-white/80 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <Link href="/" aria-label="Tap&Go home"><LogoPrimary className="h-11 w-auto sm:h-12" priority /></Link>
          <nav className="hidden items-center gap-7 text-sm font-semibold text-ink lg:flex" aria-label="Public">
            <a href="#how" className="transition hover:text-primary">How it works</a>
            <a href="#workspaces" className="transition hover:text-primary">Demo workspaces</a>
            <a href="#merchants" className="transition hover:text-primary">For business</a>
            <a href="#cards" className="transition hover:text-primary">Cards</a>
            <a href="#security" className="transition hover:text-primary">Security</a>
          </nav>
          <div className="flex items-center gap-2">
            <ThemeFlipButton />
            <Button variant="ghost" className="hidden sm:inline-flex" onClick={() => router.push('/sign-in')}>Sign in</Button>
            <Button onClick={() => enter('customer')}>Open demo wallet <ArrowRight size={16} /></Button>
          </div>
        </div>
      </header>

      <main>
        {/* ===== HERO ===== */}
        <section className="mx-auto grid max-w-6xl items-center gap-10 px-4 pb-14 pt-10 sm:px-6 lg:grid-cols-2 lg:pb-20 lg:pt-16">
          <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.55, ease: 'easeOut' }}>
            <Kicker><span className="h-1.5 w-1.5 rounded-full bg-accent" aria-hidden /> Made for Liberia · Monrovia → Paynesville → everywhere</Kicker>
            <h1 className="mt-5 text-[44px] font-extrabold leading-[1.02] tracking-tight text-ink sm:text-6xl">
              Tap. Pay.{' '}
              <span className="bg-gradient-to-r from-accent to-primary bg-clip-text text-transparent">Go.</span>
            </h1>
            <p className="mt-4 max-w-lg text-base leading-relaxed text-muted sm:text-lg">
              The wallet for everyday Liberia — pay cafés, supermarkets, pharmacies and taxis by QR,
              send money to friends, and get a receipt the moment the server confirms. No screenshots. No guesswork.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Button variant="accent" className="!px-6 !py-3 !text-base" onClick={() => enter('customer')}><ScanLine size={19} /> Try “Scan to pay”</Button>
              <Button variant="outline" className="!px-6 !py-3 !text-base" onClick={() => router.push('/sign-in')}><Smartphone size={18} /> Sign in with phone</Button>
            </div>
            <dl className="mt-9 grid max-w-lg grid-cols-3 divide-x divide-line">
              {[
                ['LRD + USD', 'separate wallets'],
                ['98.7%', 'success rate (demo)'],
                ['< 10s', 'scan to receipt'],
              ].map(([v, l]) => (
                <div key={l} className="px-4 first:pl-0">
                  <dt className="sr-only">{l}</dt>
                  <dd className="text-lg font-extrabold text-ink sm:text-xl">{v}</dd>
                  <dd className="text-[11px] font-semibold uppercase tracking-wide text-muted">{l}</dd>
                </div>
              ))}
            </dl>
          </motion.div>
          <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.55, delay: 0.12, ease: 'easeOut' }} className="pb-4 pt-2">
            <PhoneMockup />
          </motion.div>
        </section>

        {/* ===== PAY EVERYWHERE STRIP ===== */}
        <section aria-label="Where Tap&Go works" className="border-y border-line bg-white/70">
          <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-center gap-x-8 gap-y-3 px-4 py-5 sm:px-6">
            <span className="text-xs font-extrabold uppercase tracking-[.18em] text-muted">Pay at</span>
            {[
              { icon: UtensilsCrossed, label: 'Restaurants & cafés' }, { icon: ShoppingCart, label: 'Supermarkets' },
              { icon: Pill, label: 'Pharmacies' }, { icon: CarTaxiFront, label: 'Taxis & kekehs' },
              { icon: ShoppingBag, label: 'Shops' }, { icon: Wrench, label: 'Local services' },
            ].map((c) => (
              <span key={c.label} className="inline-flex items-center gap-2 text-sm font-bold text-ink"><c.icon size={18} className="text-primary" />{c.label}</span>
            ))}
          </div>
        </section>

        {/* ===== HOW IT WORKS ===== */}
        <section id="how" className="mx-auto max-w-6xl scroll-mt-24 px-4 py-16 sm:px-6 lg:py-20">
          <motion.div {...fadeUp} className="text-center">
            <Kicker>How it works</Kicker>
            <h2 className="mt-4 text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">Three steps. Zero surprises.</h2>
            <p className="mx-auto mt-3 max-w-xl text-muted">Every payment shows the merchant, amount, fee and total before you confirm — and settles on the server, not your screen.</p>
          </motion.div>
          <div className="relative mt-12 grid gap-5 md:grid-cols-3">
            <div className="absolute left-[16%] right-[16%] top-9 hidden border-t-2 border-dashed border-primary/25 md:block" aria-hidden />
            {[
              { icon: Landmark, n: '01', t: 'Fund your wallet', d: 'Top up in Liberian dollars or US dollars via Orange Money or bank transfer (sandbox adapters). Balances stay separate by currency — never silently converted.' },
              { icon: ScanLine, n: '02', t: 'Scan & review', d: 'Scan the merchant’s QR or type the code. We resolve verified merchant details, then you confirm fee + total with your PIN. Slow network? We show “processing” — never a fake success.' },
              { icon: ReceiptText, n: '03', t: 'Get your receipt', d: 'The server posts to the ledger and issues a receipt with a reference, QR and barcode — share it, download it, or print it for the counter.' },
            ].map((s, i) => (
              <motion.div key={s.t} {...fadeUp} transition={{ ...fadeUp.transition, delay: i * 0.12 }}
                className="group relative rounded-[2rem] border border-line bg-white p-7 shadow-card transition hover:-translate-y-1 hover:shadow-pop">
                <div className="flex items-center justify-between">
                  <span className="grid h-14 w-14 place-items-center rounded-2xl bg-gradient-to-br from-primary to-primary-2 text-white shadow-sm"><s.icon size={26} /></span>
                  <span className="text-4xl font-extrabold text-primary/10 transition group-hover:text-primary/25">{s.n}</span>
                </div>
                <h3 className="mt-5 text-xl font-extrabold text-ink">{s.t}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted">{s.d}</p>
              </motion.div>
            ))}
          </div>
        </section>

        {/* ===== WORKSPACES ===== */}
        <section id="workspaces" className="scroll-mt-24 border-y border-line bg-white/60">
          <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:py-20">
            <motion.div {...fadeUp} className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <Kicker>Live sandbox</Kicker>
                <h2 className="mt-4 text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">Explore a workspace</h2>
                <p className="mt-2 max-w-lg text-muted">Three real, connected products sharing one ledger. Pick a persona — everything you do affects the others in real time.</p>
              </div>
              <span className="inline-flex items-center gap-2 rounded-full border border-orange-200 bg-orange-50 px-4 py-2 text-xs font-extrabold text-accent"><Zap size={14} /> DEMO PIN 2580 · NO REAL FUNDS</span>
            </motion.div>

            <div className="mt-10 grid gap-5 md:grid-cols-3">
              {[
                { role: 'customer', icon: Wallet, tag: 'For everyone', name: 'Customer App', blurb: PERSONAS.customer.blurb, points: ['LRD + USD wallets, hide/show', 'Scan, send, receive, fund', 'Receipts, cards, activity & help'], grad: 'from-primary to-primary-2' },
                { role: 'merchant_owner', icon: Store, tag: 'For business', name: 'Merchant Center', blurb: PERSONAS.merchant_owner.blurb, points: ['Dynamic QR payment codes', 'Live paid/waiting states', 'Settlements, team & support chat'], grad: 'from-accent to-[#ff9a3d]' },
                { role: 'support_agent', icon: ShieldCheck, tag: 'For staff', name: 'Operations Console', blurb: PERSONAS.support_agent.blurb, points: ['Transaction investigation', 'Risk & support queues', 'Full audit trail on every action'], grad: 'from-deep to-surface-dark' },
              ].map((w, i) => (
                <motion.button key={w.role} {...fadeUp} transition={{ ...fadeUp.transition, delay: i * 0.1 }} onClick={() => enter(w.role)}
                  className="group relative overflow-hidden rounded-[2rem] border border-line bg-white p-7 text-left shadow-card transition hover:-translate-y-1 hover:shadow-pop">
                  <span className={`absolute inset-x-0 top-0 h-1.5 bg-gradient-to-r ${w.grad}`} aria-hidden />
                  <span className={`grid h-14 w-14 place-items-center rounded-2xl bg-gradient-to-br text-white shadow-sm ${w.grad}`}><w.icon size={26} /></span>
                  <p className="mt-5 text-[11px] font-extrabold uppercase tracking-[.18em] text-accent">{w.tag}</p>
                  <h3 className="mt-1.5 text-xl font-extrabold text-ink">{w.name}</h3>
                  <p className="mt-1 text-sm text-muted">{w.blurb}</p>
                  <ul className="mt-4 space-y-2">
                    {w.points.map((pt) => <li key={pt} className="flex items-center gap-2 text-sm font-semibold text-ink"><CheckCircle2 size={16} className="shrink-0 text-success" />{pt}</li>)}
                  </ul>
                  <span className="mt-6 inline-flex items-center gap-1.5 text-sm font-extrabold text-primary">Enter workspace <ArrowRight size={16} className="transition group-hover:translate-x-1" /></span>
                </motion.button>
              ))}
            </div>

            <div className="mt-6 flex flex-wrap items-center justify-center gap-x-8 gap-y-3 rounded-3xl border border-line bg-white px-6 py-5 text-sm font-semibold text-muted shadow-card">
              <span className="inline-flex items-center gap-2"><ShieldCheck className="text-success" size={18} /> Server-confirmed payments</span>
              <span className="inline-flex items-center gap-2"><Zap className="text-accent" size={18} /> Idempotent & ledger-backed</span>
              <span className="inline-flex items-center gap-2"><BellRing className="text-primary" size={18} /> Live notifications, click to jump in</span>
              <span className="inline-flex items-center gap-2"><CreditCard className="text-primary" size={18} /> Card tap after certification</span>
            </div>
          </div>
        </section>

        {/* ===== MERCHANTS ===== */}
        <section id="merchants" className="mx-auto max-w-6xl scroll-mt-24 px-4 py-16 sm:px-6 lg:py-24">
          <div className="grid items-center gap-10 lg:grid-cols-2">
            <motion.div {...fadeUp} className="relative">
              <div className="overflow-hidden rounded-[2rem] shadow-pop">
                <Image src="/brand/banner-cafe.webp" alt="Customer paying a café merchant with Tap&Go in Monrovia" width={1800} height={600} className="aspect-[3/1] w-full object-cover" priority={false} />
              </div>
              <div className="absolute -bottom-5 left-5 flex items-center gap-3 rounded-2xl bg-white px-4 py-3 shadow-pop">
                <span className="grid h-10 w-10 place-items-center rounded-xl bg-emerald-50 text-success"><Gauge size={20} /></span>
                <span><span className="block text-sm font-extrabold text-ink">98.7% success</span><span className="block text-[11px] text-muted">settled next business day</span></span>
              </div>
              <div className="absolute -top-4 right-5 rounded-2xl bg-deep px-4 py-3 text-white shadow-pop">
                <span className="block text-[10px] font-bold uppercase tracking-wider text-white/60">Next settlement</span>
                <span className="block text-sm font-extrabold">L$18,450.00 <span className="text-accent">(demo)</span></span>
              </div>
            </motion.div>
            <motion.div {...fadeUp} transition={{ ...fadeUp.transition, delay: 0.1 }}>
              <Kicker>For business</Kicker>
              <h2 className="mt-4 text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">Accept payment in seconds. Confirm on <span className="text-primary">your</span> screen.</h2>
              <p className="mt-3 leading-relaxed text-muted">
                Create a code for any amount, watch it move from waiting to paid the instant the server confirms,
                then reconcile gross, fees and net per currency. Your customers’ screenshots never count as proof — Tap&Go does.
              </p>
              <ul className="mt-6 space-y-3">
                {[
                  ['Dynamic QR codes', 'any amount, currency, reference & expiry'],
                  ['Live status polling', 'waiting → paid / expired, in real time'],
                  ['Settlements & reports', 'fees up front, exports per branch & staff'],
                ].map(([t, d]) => (
                  <li key={t} className="flex gap-3">
                    <span className="mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-full bg-primary/10 text-primary"><CheckCircle2 size={15} /></span>
                    <span className="text-sm"><strong className="text-ink">{t}</strong> <span className="text-muted">— {d}</span></span>
                  </li>
                ))}
              </ul>
              <div className="mt-8 flex flex-wrap gap-3">
                <Button className="!px-6 !py-3" onClick={() => enter('merchant_owner')}><Store size={18} /> Open Merchant Center</Button>
                <Button variant="outline" className="!px-6 !py-3" onClick={() => { setPersona('merchant_owner'); router.push('/merchant/accept'); }}><QrCode size={18} /> See accept-payment flow</Button>
              </div>
            </motion.div>
          </div>
        </section>

        {/* ===== CARDS ===== */}
        <section id="cards" className="mx-auto max-w-6xl scroll-mt-24 px-4 pb-16 sm:px-6 lg:pb-24">
          <div className="grid items-center gap-10 lg:grid-cols-2">
            <motion.div {...fadeUp} className="order-2 lg:order-1">
              <Kicker>Tap&Go cards</Kicker>
              <h2 className="mt-4 text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">A purple card for contactless moments — honestly gated.</h2>
              <p className="mt-3 leading-relaxed text-muted">
                Freeze, limits and alerts work today in the sandbox. Tap-to-pay only switches on after our
                issuing partner certifies the processor and terminals. We’d rather show you the roadmap than fake the tap.
              </p>
              <ul className="mt-6 space-y-3">
                {[
                  ['Instant freeze & limits', 'server-applied, audit-logged'],
                  ['Tokenised by the processor', 'we never store card numbers or CVV'],
                  ['Tap roadmap', 'clearly flagged until certification'],
                ].map(([t, d]) => (
                  <li key={t} className="flex gap-3">
                    <span className="mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-full bg-accent/15 text-accent"><CreditCard size={15} /></span>
                    <span className="text-sm"><strong className="text-ink">{t}</strong> <span className="text-muted">— {d}</span></span>
                  </li>
                ))}
              </ul>
              <Button variant="outline" className="mt-8 !px-6 !py-3" onClick={() => enter('customer')}>View my cards <ArrowRight size={17} /></Button>
            </motion.div>
            <motion.div {...fadeUp} transition={{ ...fadeUp.transition, delay: 0.1 }} className="relative order-1 lg:order-2">
              <div className="overflow-hidden rounded-[2rem] shadow-pop">
                <Image src="/brand/banner-card.webp" alt="Tap&Go contactless card beside a phone" width={1800} height={600} className="aspect-[3/1] w-full object-cover" />
              </div>
              <div className="absolute -bottom-5 right-5 flex items-center gap-2.5 rounded-2xl bg-white px-4 py-3 shadow-pop">
                <Lock size={18} className="text-primary" />
                <span className="text-xs font-bold text-ink">Tap-to-pay pending certification</span>
              </div>
            </motion.div>
          </div>
        </section>

        {/* ===== SECURITY (dark) ===== */}
        <section id="security" className="bg-art-dark scroll-mt-24 text-white">
          <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:py-20">
            <motion.div {...fadeUp} className="flex flex-col items-start justify-between gap-6 md:flex-row md:items-end">
              <div>
                <Kicker light>Built like money should be</Kicker>
                <h2 className="mt-4 max-w-xl text-3xl font-extrabold tracking-tight sm:text-4xl">Confirmed by the server — never by a screenshot.</h2>
              </div>
              <LogoReversed className="h-16 w-auto shrink-0" />
            </motion.div>
            <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {[
                { icon: BadgeCheck, t: 'Server-confirmed', d: 'A payment is “paid” only after ledger entries post on the backend (Neon Postgres).' },
                { icon: ScrollText, t: 'Ledger-backed', d: 'Append-only double-entry records in integer minor units — balances are derived, never guessed.' },
                { icon: Zap, t: 'Idempotent', d: 'Retry-safe requests: double-taps and dropped connections can’t double-charge anyone.' },
                { icon: Lock, t: 'PINs hashed, secrets server-only', d: 'HMAC-validated provider webhooks; no secret ever ships to the browser.' },
              ].map((f, i) => (
                <motion.div key={f.t} {...fadeUp} transition={{ ...fadeUp.transition, delay: i * 0.08 }}
                  className="rounded-3xl bg-white/10 p-6 backdrop-blur transition hover:bg-white/15">
                  <span className="grid h-12 w-12 place-items-center rounded-2xl bg-accent text-white"><f.icon size={24} /></span>
                  <h3 className="mt-4 font-extrabold">{f.t}</h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-white/70">{f.d}</p>
                </motion.div>
              ))}
            </div>
            <div className="mt-8 flex flex-wrap items-center gap-3 text-sm text-white/70">
              <FileCheck2 size={17} className="text-accent" />
              <span>Full requirements & launch gates live in our PRD — licensing, partner rails and processor certification before real funds move.</span>
            </div>
          </div>
        </section>

        {/* ===== FAQ ===== */}
        <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:py-20">
          <motion.div {...fadeUp} className="mb-8 text-center">
            <Kicker>Questions</Kicker>
            <h2 className="mt-4 text-3xl font-extrabold tracking-tight text-ink">Before you tap</h2>
          </motion.div>
          <motion.div {...fadeUp}><Faq /></motion.div>
        </section>

        {/* ===== CTA ===== */}
        <section className="mx-auto max-w-6xl px-4 pb-20 sm:px-6">
          <motion.div {...fadeUp} className="bg-art-dark relative overflow-hidden rounded-[2.5rem] px-6 py-12 text-center text-white shadow-pop sm:px-12">
            <div className="relative">
              <LogoReversed className="mx-auto h-16 w-auto" />
              <h2 className="mt-5 text-3xl font-extrabold tracking-tight sm:text-4xl">Tap. Pay. <span className="text-accent">Go.</span></h2>
              <p className="mx-auto mt-3 max-w-md text-white/75">Open the live sandbox, scan a demo merchant code, and watch confirmation, notifications and receipts move in real time.</p>
              <div className="mt-8 flex flex-wrap justify-center gap-3">
                <Button variant="accent" className="!px-6 !py-3" onClick={() => enter('customer')}><ScanLine size={18} /> Start as customer</Button>
                <Button variant="outline" className="!border-white/30 !bg-white/10 !text-white !px-6 !py-3 hover:!bg-white/20" onClick={() => enter('merchant_owner')}><Store size={18} /> I’m a business</Button>
              </div>
              <p className="mt-5 text-xs text-white/50">Sandbox · Demo PIN 2580 · © 2026 Tap&Go · Version 1.1.1.0</p>
            </div>
          </motion.div>
        </section>
      </main>

      {/* ===== FOOTER ===== */}
      <footer className="bg-deep text-white">
        <div className="mx-auto grid max-w-6xl gap-10 px-4 py-14 sm:px-6 md:grid-cols-[1.4fr_1fr_1fr_1fr]">
          <div>
            <LogoReversed className="h-14 w-auto" />
            <p className="mt-3 max-w-xs text-sm leading-relaxed text-white/65">Cashless payments for Liberia. One wallet, verified merchants, receipts you can trust.</p>
            <p className="mt-4 text-sm font-bold text-accent">Tap. Pay. Go.</p>
          </div>
          <nav aria-label="Product">
            <p className="text-xs font-extrabold uppercase tracking-[.18em] text-white/45">Product</p>
            <ul className="mt-3.5 space-y-2.5 text-sm font-semibold text-white/80">
              <li><button className="hover:text-white" onClick={() => enter('customer')}>Customer app</button></li>
              <li><button className="hover:text-white" onClick={() => enter('merchant_owner')}>Merchant Center</button></li>
              <li><button className="hover:text-white" onClick={() => enter('support_agent')}>Operations console</button></li>
              <li><Link className="hover:text-white" href="/sign-in">Sign in</Link></li>
            </ul>
          </nav>
          <nav aria-label="Explore">
            <p className="text-xs font-extrabold uppercase tracking-[.18em] text-white/45">Explore</p>
            <ul className="mt-3.5 space-y-2.5 text-sm font-semibold text-white/80">
              <li><a className="hover:text-white" href="#how">How it works</a></li>
              <li><a className="hover:text-white" href="#merchants">For business</a></li>
              <li><a className="hover:text-white" href="#cards">Cards</a></li>
              <li><a className="hover:text-white" href="#security">Security</a></li>
            </ul>
          </nav>
          <div>
            <p className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-[.18em] text-white/45"><Building2 size={14} /> Sandbox status</p>
            <p className="mt-3.5 text-sm leading-relaxed text-white/65">Demo build on Neon + Vercel. Real funds await Liberian licensing, partner rails and card certification.</p>
          </div>
        </div>
        <div className="border-t border-white/10">
          <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-2 px-4 py-5 text-xs text-white/50 sm:px-6">
            <span>© 2026 Tap&Go. All Rights Reserved.</span>
            <span>Version 1.1.1.0</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
