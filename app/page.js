'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import { motion, AnimatePresence } from 'motion/react';
import { ScanLine, ShieldCheck, Zap, Store, CreditCard, ArrowRight, BadgeCheck, Smartphone } from 'lucide-react';
import { LogoPrimary, LogoReversed, DemoBanner } from '../components/brand/Brand.jsx';
import { Button } from '../components/ui.jsx';
import { setPersona, PERSONAS, cn } from '../lib/utils.js';
import { ThemeFlipButton } from '../components/navigation/TopBar.jsx';

const SLIDES = [
  { src: '/brand/banner-cafe.webp', alt: 'Customer tapping a phone to pay at a Monrovia café counter', kicker: 'Everyday payments', title: 'Tap your phone. Pay in seconds.', text: 'Restaurants, shops, supermarkets and taxis across Monrovia & Paynesville.' },
  { src: '/brand/banner-card.webp', alt: 'Tap&Go phone and contactless card', kicker: 'Wallet + card', title: 'One wallet for LRD and USD.', text: 'Fund from Orange Money (sandbox), send to friends, pay merchants by QR.' },
  { src: '/brand/banner-everyday.webp', alt: 'Tap&Go card, phone and everyday payment icons', kicker: 'Safe by design', title: 'Confirmed by the server — never by a screenshot.', text: 'Every payment is ledger-backed, idempotent and receipted.' },
];

const ROLE_ROUTES = { customer: '/home', merchant_owner: '/merchant', support_agent: '/ops' };

export default function LandingPage() {
  const router = useRouter();
  const [slide, setSlide] = useState(0);
  useEffect(() => { const t = setInterval(() => setSlide((s) => (s + 1) % SLIDES.length), 5200); return () => clearInterval(t); }, []);
  const enter = (role) => { setPersona(role); router.push(ROLE_ROUTES[role]); };
  const cur = SLIDES[slide];

  return (
    <div className="bg-art-light min-h-dvh">
      <DemoBanner />
      <header className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4 sm:px-6">
        <LogoPrimary className="h-12 w-auto sm:h-14" priority />
        <nav className="hidden items-center gap-6 text-sm font-semibold text-ink md:flex" aria-label="Public">
          <a href="#how" className="hover:text-primary">How it works</a>
          <a href="#merchants" className="hover:text-primary">For merchants</a>
          <a href="#cards" className="hover:text-primary">Cards</a>
        </nav>
        <div className="flex items-center gap-2">
          <ThemeFlipButton />
          <Button variant="ghost" onClick={() => router.push('/sign-in')}>Sign in</Button>
          <Button onClick={() => enter('customer')}>Open demo wallet <ArrowRight size={16} /></Button>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 sm:px-6">
        <section className="relative overflow-hidden rounded-[2rem] shadow-pop" aria-roledescription="carousel" aria-label="Tap&Go highlights">
          <AnimatePresence mode="wait">
            <motion.div key={slide} initial={{ opacity: 0, scale: 1.02 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} transition={{ duration: .45 }}>
              <Image src={cur.src} alt={cur.alt} width={1800} height={600} priority={slide === 0} className="h-[340px] w-full object-cover sm:h-[440px]" />
            </motion.div>
          </AnimatePresence>
          <div className="absolute inset-0 bg-gradient-to-r from-deep/75 via-deep/35 to-transparent" />
          <div className="absolute inset-0 flex flex-col justify-end p-6 sm:justify-center sm:p-10">
            <motion.div key={`t-${slide}`} initial={{ y: 16, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ duration: .4 }} className="max-w-xl text-white">
              <p className="text-xs font-extrabold uppercase tracking-[.2em] text-accent">{cur.kicker}</p>
              <h1 className="mt-2 text-3xl font-extrabold leading-tight sm:text-5xl">{cur.title}</h1>
              <p className="mt-3 max-w-md text-sm text-white/85 sm:text-base">{cur.text}</p>
              <div className="mt-6 flex flex-wrap gap-3">
                <Button variant="accent" onClick={() => enter('customer')}><ScanLine size={17} /> Try “Scan to pay”</Button>
                <Button variant="outline" onClick={() => enter('merchant_owner')}><Store size={17} /> Merchant demo</Button>
              </div>
            </motion.div>
          </div>
          <div className="absolute bottom-4 right-5 flex gap-1.5" role="tablist" aria-label="Slides">
            {SLIDES.map((s, i) => (
              <button key={s.src} role="tab" aria-selected={i === slide} aria-label={`Show slide ${i + 1}: ${s.title}`}
                onClick={() => setSlide(i)} className={cn('h-2.5 rounded-full transition-all', i === slide ? 'w-8 bg-accent' : 'w-2.5 bg-white/60 hover:bg-white')} />
            ))}
          </div>
        </section>

        <section id="how" className="py-10">
          <h2 className="text-center text-2xl font-extrabold sm:text-3xl">Tap. Pay. <span className="text-accent">Go.</span></h2>
          <p className="mx-auto mt-2 max-w-xl text-center text-sm text-muted">A Liberian wallet for paying people and businesses — built around clarity, trust and a confirmed status on every transaction.</p>
          <div className="mt-8 grid gap-4 sm:grid-cols-3">
            {[
              { icon: Smartphone, t: '1. Fund your wallet', d: 'Orange Money or bank transfer (sandbox adapters) in LRD or USD. Balances are kept separate by currency — never silently converted.' },
              { icon: ScanLine, t: '2. Scan & review', d: 'Scan a merchant QR or enter the payment code. You always see the merchant, amount, fee and total before confirming with your PIN.' },
              { icon: BadgeCheck, t: '3. Get a receipt', d: 'The server confirms, posts to the ledger and issues a receipt with a reference — ready to share or download.' },
            ].map((s) => (
              <div key={s.t} className="rounded-3xl border border-line bg-white p-6 shadow-card">
                <div className="grid h-12 w-12 place-items-center rounded-2xl bg-primary/10 text-primary"><s.icon size={24} /></div>
                <h3 className="mt-4 font-extrabold">{s.t}</h3><p className="mt-1.5 text-sm text-muted">{s.d}</p>
              </div>
            ))}
          </div>
        </section>

        <section aria-label="Choose a demo workspace" className="pb-4">
          <h2 className="text-xl font-extrabold">Explore a workspace <span className="text-sm font-semibold text-muted">(sandbox personas)</span></h2>
          <div className="mt-4 grid gap-4 md:grid-cols-3">
            {Object.values(PERSONAS).map((p) => (
              <button key={p.role} onClick={() => enter(p.role)}
                className="group rounded-3xl border border-line bg-white p-6 text-left shadow-card transition hover:-translate-y-0.5 hover:border-primary/40">
                <p className="text-xs font-extrabold uppercase tracking-widest text-accent">{p.label}</p>
                <p className="mt-2 font-extrabold">{p.name}</p>
                <p className="mt-1 text-sm text-muted">{p.blurb}</p>
                <span className="mt-4 inline-flex items-center gap-1 text-sm font-bold text-primary">Enter workspace <ArrowRight size={15} className="transition group-hover:translate-x-0.5" /></span>
              </button>
            ))}
          </div>
          <div className="mt-4 flex flex-wrap items-center gap-x-6 gap-y-2 rounded-3xl border border-line bg-white px-6 py-4 text-sm text-muted shadow-card">
            <span className="inline-flex items-center gap-2"><ShieldCheck className="text-success" size={17} /> Server-confirmed payments</span>
            <span className="inline-flex items-center gap-2"><Zap className="text-accent" size={17} /> Idempotent, ledger-backed</span>
            <span className="inline-flex items-center gap-2"><CreditCard className="text-primary" size={17} /> Card tap pending processor certification</span>
          </div>
        </section>

        <section id="merchants" className="grid items-center gap-6 py-10 md:grid-cols-2">
          <div className="overflow-hidden rounded-[2rem] shadow-card">
            <Image src="/brand/banner-cafe.webp" alt="Customer paying a café merchant with Tap&Go in Monrovia" width={1800} height={600} className="aspect-[3/1] w-full object-cover" />
          </div>
          <div>
            <p className="text-xs font-extrabold uppercase tracking-[.2em] text-accent">For merchants</p>
            <h2 className="mt-2 text-2xl font-extrabold sm:text-3xl">Accept payment with a QR — confirm on the merchant screen, not the customer’s.</h2>
            <p className="mt-3 text-sm text-muted">Create a payment code for any amount, watch it move from waiting to paid, and reconcile settlements with fees shown up front.</p>
            <Button className="mt-5" onClick={() => enter('merchant_owner')}>Open Merchant Center <ArrowRight size={16} /></Button>
          </div>
        </section>

        <section id="cards" className="grid items-center gap-6 pb-12 md:grid-cols-2">
          <div className="order-2 md:order-1">
            <p className="text-xs font-extrabold uppercase tracking-[.2em] text-accent">Tap&Go cards</p>
            <h2 className="mt-2 text-2xl font-extrabold sm:text-3xl">A purple card for contactless moments — once the rails are certified.</h2>
            <p className="mt-3 text-sm text-muted">Card controls, limits and freeze are live in the sandbox. Tap-to-pay lights up only after processor and terminal certification — we won’t pretend otherwise.</p>
            <Button variant="outline" className="mt-5" onClick={() => enter('customer')}>View my cards <ArrowRight size={16} /></Button>
          </div>
          <div className="order-1 overflow-hidden rounded-[2rem] shadow-card md:order-2">
            <Image src="/brand/banner-card.webp" alt="Tap&Go contactless card beside a phone" width={1800} height={600} className="aspect-[3/1] w-full object-cover" />
          </div>
        </section>
      </main>

      <footer className="bg-art-dark text-white">
        <div className="mx-auto flex max-w-6xl flex-col items-start gap-4 px-4 py-10 sm:px-6 md:flex-row md:items-center md:justify-between">
          <div>
            <LogoReversed className="h-14 w-auto" />
            <p className="mt-2 text-sm text-white/70">Tap. Pay. Go. — Cashless payments for Liberia.</p>
          </div>
          <p className="text-xs text-white/50">Sandbox build · No real funds · Launch subject to Liberian licensing, partner and processor approvals.</p>
        </div>
      </footer>
    </div>
  );
}
