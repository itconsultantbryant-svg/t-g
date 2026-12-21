'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import Link from 'next/link';
import { motion, AnimatePresence } from 'motion/react';
import {
  ArrowRight, CheckCircle2, CreditCard, Menu, QrCode, Scissors, Store, X,
  Pill, ShoppingCart, ShoppingBag, CarTaxiFront, UtensilsCrossed, Wrench, ChevronRight,
} from 'lucide-react';
import { LogoPrimary, LogoSecondary, DemoBanner } from '../components/brand/Brand.jsx';
import { ThemeFlipButton } from '../components/navigation/TopBar.jsx';
import { fetchMe, roleHome, cn } from '../lib/utils.js';
import { formatMoney } from '../lib/format.js';

const NAV = [
  { href: '#how', label: 'How it works' },
  { href: '#business', label: 'Business' },
  { href: '#cards', label: 'Cards' },
];

function LandingNav() {
  const router = useRouter();
  const [user, setUser] = useState(null);
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => { fetchMe().then(setUser); }, []);
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const initials = user?.name?.split(/\s+/).slice(0, 2).map((w) => w[0].toUpperCase()).join('') || '';

  return (
    <header className={cn('sticky top-0 z-40 border-b border-line/70 bg-white/85 backdrop-blur-md transition-shadow', scrolled && 'shadow-card')}>
      <div className="mx-auto flex h-16 max-w-6xl items-center gap-3 px-4 sm:px-6">
        <Link href="/" aria-label="Tap&Go home" className="shrink-0">
          <LogoPrimary className="h-10 w-auto sm:h-11" priority />
        </Link>

        <nav className="mx-auto hidden items-center gap-1 lg:flex" aria-label="Main">
          {NAV.map((n) => (
            <a key={n.href} href={n.href} className="rounded-full px-4 py-2 text-sm font-semibold text-ink transition hover:bg-primary/5 hover:text-primary">{n.label}</a>
          ))}
        </nav>

        <div className="ml-auto flex items-center gap-2 lg:ml-0">
          <ThemeFlipButton />
          {user ? (
            <>
              <span className="hidden items-center gap-2 text-sm font-semibold text-ink sm:flex">
                <span className="grid h-8 w-8 place-items-center rounded-full bg-primary text-xs font-extrabold text-white">{initials}</span>
                {user.name.split(' ')[0]}
              </span>
              <button onClick={() => router.push(roleHome(user.role))}
                className="inline-flex items-center gap-1.5 rounded-full bg-primary px-4 py-2 text-sm font-bold text-white shadow-sm transition hover:bg-primary-2 active:scale-[.98]">
                Open app <ArrowRight size={15} />
              </button>
            </>
          ) : (
            <>
              <Link href="/sign-in" className="hidden rounded-full px-4 py-2 text-sm font-bold text-ink transition hover:bg-appbg sm:block">Sign in</Link>
              <Link href="/sign-in?mode=signup"
                className="inline-flex items-center gap-1.5 rounded-full bg-accent px-4 py-2 text-sm font-bold text-white shadow-sm transition hover:brightness-105 active:scale-[.98]">
                Get started <ArrowRight size={15} />
              </Link>
            </>
          )}
          <button className="grid h-10 w-10 place-items-center rounded-full text-ink hover:bg-appbg lg:hidden"
            onClick={() => setOpen((o) => !o)} aria-expanded={open} aria-label={open ? 'Close menu' : 'Open menu'}>
            {open ? <X size={21} /> : <Menu size={21} />}
          </button>
        </div>
      </div>

      <AnimatePresence>
        {open && (
          <motion.nav initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }} className="overflow-hidden border-t border-line bg-white lg:hidden" aria-label="Mobile">
            <div className="space-y-1 px-4 py-3">
              {NAV.map((n) => (
                <a key={n.href} href={n.href} onClick={() => setOpen(false)}
                  className="flex items-center justify-between rounded-2xl px-4 py-3 text-base font-bold text-ink hover:bg-primary/5">
                  {n.label}<ChevronRight size={17} className="text-muted" />
                </a>
              ))}
              {!user && (
                <Link href="/sign-in" onClick={() => setOpen(false)} className="flex items-center justify-between rounded-2xl px-4 py-3 text-base font-bold text-primary hover:bg-primary/5">
                  Sign in<ChevronRight size={17} />
                </Link>
              )}
            </div>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
}

const fadeUp = {
  initial: { opacity: 0, y: 20 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: '-40px' },
  transition: { duration: 0.45, ease: 'easeOut' },
};

export default function LandingPage() {
  return (
    <div className="bg-art-light min-h-dvh">
      <DemoBanner />
      <LandingNav />

      <main>
        {/* HERO */}
        <section className="mx-auto grid max-w-6xl items-center gap-10 px-4 pb-12 pt-10 sm:px-6 lg:grid-cols-2 lg:pt-16">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
            <p className="text-xs font-extrabold uppercase tracking-[.2em] text-accent">Liberia · LRD &amp; USD</p>
            <h1 className="mt-3 text-5xl font-extrabold leading-[1.02] tracking-tight text-ink sm:text-6xl">
              Tap. Pay. <span className="text-accent">Go.</span>
            </h1>
            <p className="mt-4 max-w-md text-lg text-muted">Pay by QR. Send money. Get a receipt — instantly.</p>
            <p className="mt-2 text-xs font-extrabold uppercase tracking-[.18em] text-primary">Easy · Quick · Instant · Cashless</p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Link href="/sign-in?mode=signup"
                className="inline-flex items-center gap-2 rounded-full bg-accent px-6 py-3 text-base font-bold text-white shadow-sm transition hover:brightness-105 active:scale-[.98]">
                Create free account <ArrowRight size={18} />
              </Link>
              <Link href="/sign-in"
                className="inline-flex items-center gap-2 rounded-full border border-line bg-white px-6 py-3 text-base font-bold text-ink shadow-sm transition hover:border-primary/40 active:scale-[.98]">
                Sign in
              </Link>
            </div>
            <p className="mt-4 flex items-center gap-2 text-sm font-semibold text-muted">
              <CheckCircle2 size={16} className="text-success" /> Card, phone &amp; QR — one wallet.
            </p>
          </motion.div>

          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, delay: 0.1 }} className="relative">
            <div className="overflow-hidden rounded-[2rem] shadow-pop">
              <Image src="/brand/banner-cafe.webp" alt="Paying at a café with Tap&Go" width={1800} height={600} priority className="aspect-[3/1] w-full object-cover" />
            </div>
            <motion.div animate={{ y: [0, -6, 0] }} transition={{ duration: 4.5, repeat: Infinity, ease: 'easeInOut' }}
              className="absolute -bottom-5 left-5 flex items-center gap-2.5 rounded-2xl bg-white px-4 py-3 shadow-pop">
              <span className="grid h-9 w-9 place-items-center rounded-xl bg-emerald-50 text-success"><CheckCircle2 size={19} /></span>
              <span>
                <span className="block text-sm font-extrabold text-ink">Payment confirmed</span>
                <span className="block text-xs text-muted">Café Grand Bassa · {formatMoney(185000, 'LRD')}</span>
              </span>
            </motion.div>
          </motion.div>
        </section>

        {/* PAY AT */}
        <section aria-label="Where Tap&Go works" className="border-y border-line bg-white/70">
          <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-center gap-x-7 gap-y-2.5 px-4 py-4 text-sm font-bold text-ink sm:px-6">
            {[
              { icon: UtensilsCrossed, label: 'Cafés & restaurants' }, { icon: ShoppingCart, label: 'Supermarkets' },
              { icon: Pill, label: 'Pharmacies' }, { icon: CarTaxiFront, label: 'Taxis & kekehs' },
              { icon: ShoppingBag, label: 'Shops' }, { icon: Scissors, label: 'Services' },
            ].map((c) => (
              <span key={c.label} className="inline-flex items-center gap-2"><c.icon size={17} className="text-primary" />{c.label}</span>
            ))}
          </div>
        </section>

        {/* HOW */}
        <section id="how" className="mx-auto max-w-6xl scroll-mt-20 px-4 py-14 sm:px-6">
          <motion.h2 {...fadeUp} className="text-center text-3xl font-extrabold tracking-tight text-ink">How it works</motion.h2>
          <div className="mt-9 grid gap-4 md:grid-cols-3">
            {[
              { n: '1', t: 'Add money', d: 'Orange Money or bank — LRD or USD.' },
              { n: '2', t: 'Scan & confirm', d: 'Check the total, enter your PIN.' },
              { n: '3', t: 'Done', d: 'Instant confirmation + receipt.' },
            ].map((s, i) => (
              <motion.div key={s.t} {...fadeUp} transition={{ ...fadeUp.transition, delay: i * 0.1 }}
                className="rounded-3xl border border-line bg-white p-6 text-center shadow-card">
                <span className="mx-auto grid h-11 w-11 place-items-center rounded-full bg-primary text-base font-extrabold text-white">{s.n}</span>
                <h3 className="mt-3.5 font-extrabold text-ink">{s.t}</h3>
                <p className="mt-1 text-sm text-muted">{s.d}</p>
              </motion.div>
            ))}
          </div>
        </section>

        {/* BUSINESS */}
        <section id="business" className="mx-auto max-w-6xl scroll-mt-20 px-4 pb-14 sm:px-6">
          <div className="grid items-center gap-8 rounded-[2rem] border border-line bg-white p-6 shadow-card sm:p-8 lg:grid-cols-2">
            <div className="overflow-hidden rounded-3xl">
              <Image src="/brand/banner-everyday.webp" alt="Tap&Go for business" width={1800} height={600} className="aspect-[3/1] w-full object-cover" />
            </div>
            <motion.div {...fadeUp}>
              <p className="text-xs font-extrabold uppercase tracking-[.18em] text-accent">For business</p>
              <h2 className="mt-2 text-2xl font-extrabold tracking-tight text-ink sm:text-3xl">Accept QR payments. See “paid” live.</h2>
              <p className="mt-2 text-muted">Create a code, watch it settle, reconcile fees — in the Merchant Center.</p>
              <Link href="/sign-in" className="mt-5 inline-flex items-center gap-2 rounded-full bg-primary px-5 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-primary-2 active:scale-[.98]">
                <Store size={16} /> Open Merchant Center
              </Link>
            </motion.div>
          </div>
        </section>

        {/* CARDS */}
        <section id="cards" className="mx-auto max-w-6xl scroll-mt-20 px-4 pb-16 sm:px-6">
          <div className="grid items-center gap-8 rounded-[2rem] border border-line bg-white p-6 shadow-card sm:p-8 lg:grid-cols-2">
            <motion.div {...fadeUp} className="order-2 lg:order-1">
              <p className="text-xs font-extrabold uppercase tracking-[.18em] text-accent">Tap&Go card</p>
              <h2 className="mt-2 text-2xl font-extrabold tracking-tight text-ink sm:text-3xl">One card. Freeze anytime.</h2>
              <p className="mt-2 text-muted">Limits, alerts and instant freeze in your app. Tap-to-pay arrives after certification.</p>
              <Link href="/sign-in?mode=signup" className="mt-5 inline-flex items-center gap-2 rounded-full border border-primary px-5 py-2.5 text-sm font-bold text-primary transition hover:bg-primary/5 active:scale-[.98]">
                <CreditCard size={16} /> Get started
              </Link>
            </motion.div>
            <div className="order-1 overflow-hidden rounded-3xl lg:order-2">
              <Image src="/brand/banner-card.webp" alt="Tap&Go card and phone" width={1800} height={600} className="aspect-[3/1] w-full object-cover object-[72%_center]" />
            </div>
          </div>
        </section>

        {/* CTA */}
        <section className="mx-auto max-w-6xl px-4 pb-16 sm:px-6">
          <motion.div {...fadeUp} className="bg-logo-deep overflow-hidden rounded-[2rem] px-6 py-12 text-center text-white shadow-pop">
            <LogoSecondary className="mx-auto h-20 w-auto" />
            <h2 className="mt-5 text-3xl font-extrabold">Tap. Pay. <span className="text-accent">Go.</span></h2>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <Link href="/sign-in?mode=signup" className="inline-flex items-center gap-2 rounded-full bg-accent px-6 py-3 font-bold text-white transition hover:brightness-105 active:scale-[.98]">
                <QrCode size={17} /> Create account
              </Link>
              <Link href="/sign-in" className="inline-flex items-center gap-2 rounded-full border border-white/30 bg-white/10 px-6 py-3 font-bold text-white transition hover:bg-white/20 active:scale-[.98]">
                Sign in
              </Link>
            </div>
          </motion.div>
        </section>
      </main>

      <footer className="bg-logo-deep text-white">
        <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-5 px-4 py-9 sm:px-6 md:flex-row md:items-center">
          <div className="flex items-center gap-4">
            <LogoSecondary className="h-12 w-auto" />
            <div>
              <p className="font-bold">Tap. Pay. Go.</p>
              <p className="text-xs text-white/55">© 2026 Tap&Go. All Rights Reserved. · v1.1.1.0</p>
            </div>
          </div>
          <nav className="flex flex-wrap gap-x-6 gap-y-2 text-sm font-semibold text-white/80" aria-label="Footer">
            <a href="#how" className="hover:text-white">How it works</a>
            <a href="#business" className="hover:text-white">Business</a>
            <a href="#cards" className="hover:text-white">Cards</a>
            <Link href="/sign-in" className="hover:text-white">Sign in</Link>
          </nav>
        </div>
      </footer>
    </div>
  );
}
