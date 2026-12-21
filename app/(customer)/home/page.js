'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { motion } from 'motion/react';
import { Eye, EyeOff, ScanLine, ArrowLeftRight, QrCode, Wallet, CreditCard, ReceiptText, TrendingDown, TrendingUp, Plus, ArrowRight, AlertTriangle, Banknote } from 'lucide-react';
import { Button, Card, StatusChip, SkeletonRows, EmptyState } from '../../../components/ui.jsx';
import { apiFetch, cn } from '../../../lib/utils.js';
import { formatMoney, formatDateTime } from '../../../lib/format.js';

export default function HomePage() {
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const [currency, setCurrency] = useState('LRD');
  const [hidden, setHidden] = useState(false);
  const [offline, setOffline] = useState(false);

  async function load() {
    setError('');
    try { setData(await apiFetch('/api/wallet')); }
    catch (e) { setError(e.message); }
  }
  useEffect(() => { load(); }, []);
  useEffect(() => {
    const t = setInterval(() => { if (!document.hidden) load(); }, 10000); // live balance refresh
    return () => clearInterval(t);
  }, []);
  useEffect(() => {
    const on = () => setOffline(false), off = () => setOffline(true);
    window.addEventListener('online', on); window.addEventListener('offline', off);
    return () => { window.removeEventListener('online', on); window.removeEventListener('offline', off); };
  }, []);

  const wallet = data?.wallets?.[currency];
  const firstName = data?.user?.name?.split(' ')[0] || 'there';

  return (
    <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: .25 }}>
      <p className="text-sm font-semibold text-muted">Good day, {firstName}</p>
      <h1 className="mt-0.5 text-2xl font-extrabold tracking-tight sm:text-3xl">Overview</h1>

      {offline && (
        <div role="alert" className="mt-4 flex items-center gap-2 rounded-2xl border border-orange-200 bg-orange-50 px-4 py-3 text-sm font-semibold text-accent">
          <AlertTriangle size={17} /> You appear to be offline. Balances may be out of date — nothing will be sent until you reconnect.
        </div>
      )}
      {error && (
        <div role="alert" className="mt-4 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm">
          <span className="font-semibold text-error">We couldn’t load your wallet.</span> <span className="text-muted">{error}</span>
          <Button variant="outline" className="ml-3 !py-1.5" onClick={load}>Retry</Button>
        </div>
      )}

      {!data && !error ? <div className="mt-5"><SkeletonRows n={3} /></div> : wallet && (
        <>
          <div className="mt-5 grid gap-4 lg:grid-cols-3">
            <section aria-label="Wallet balance" className="bg-art-dark relative overflow-hidden rounded-[2rem] p-6 text-white shadow-pop lg:col-span-2">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-xs font-extrabold uppercase tracking-[.18em] text-white/60">Available balance · {currency}</p>
                  <p className="mt-2 text-4xl font-extrabold tracking-tight sm:text-5xl">
                    {hidden ? '••••••' : formatMoney(wallet.balanceMinor, currency)}
                  </p>
                  <p className="mt-1 text-xs text-white/60">{currency === 'LRD' ? 'Liberian dollars' : 'US dollars'}</p>
                </div>
                <button onClick={() => setHidden((h) => !h)} aria-label={hidden ? 'Show balance' : 'Hide balance'} aria-pressed={hidden}
                  className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-white/15 hover:bg-white/25">
                  {hidden ? <Eye size={18} /> : <EyeOff size={18} />}
                </button>
              </div>
              <div className="mt-5 flex flex-wrap gap-2" role="tablist" aria-label="Currency">
                {['LRD', 'USD'].map((c) => (
                  <button key={c} role="tab" aria-selected={currency === c} onClick={() => setCurrency(c)}
                    className={cn('rounded-full px-4 py-1.5 text-sm font-bold transition', currency === c ? 'bg-accent text-white' : 'bg-white/15 text-white/85 hover:bg-white/25')}>
                    {c === 'LRD' ? 'L$ · LRD' : '$ · USD'}
                  </button>
                ))}
              </div>
              <div className="mt-6 grid grid-cols-2 gap-3 text-sm">
                <div className="rounded-2xl bg-white/10 px-4 py-3">
                  <p className="flex items-center gap-1.5 text-white/65"><TrendingUp size={15} className="text-emerald-300" /> Received (shown period)</p>
                  <p className="mt-1 font-extrabold">{hidden ? '••••' : formatMoney(wallet.receivedMinor, currency)}</p>
                </div>
                <div className="rounded-2xl bg-white/10 px-4 py-3">
                  <p className="flex items-center gap-1.5 text-white/65"><TrendingDown size={15} className="text-orange-300" /> Sent (shown period)</p>
                  <p className="mt-1 font-extrabold">{hidden ? '••••' : formatMoney(wallet.sentMinor, currency)}</p>
                </div>
              </div>
            </section>

            <Card aria-label="Quick actions">
              <h2 className="font-extrabold">Quick actions</h2>
              <div className="mt-4 grid grid-cols-2 gap-2.5">
                {[
                  { href: '/scan', icon: ScanLine, label: 'Scan to pay', accent: true },
                  { href: '/send', icon: ArrowLeftRight, label: 'Send money' },
                  { href: '/receive', icon: QrCode, label: 'Receive money' },
                  { href: '/wallet', icon: Plus, label: 'Add money' },
                  { href: '/cards', icon: CreditCard, label: 'My cards' },
                  { href: '/activity', icon: ReceiptText, label: 'Activity' },
                ].map((a) => (
                  <Link key={a.href} href={a.href}
                    className={cn('flex flex-col items-start gap-2 rounded-2xl border p-3.5 text-sm font-bold transition hover:-translate-y-0.5',
                      a.accent ? 'border-accent bg-accent text-white shadow-sm' : 'border-line bg-appbg text-ink hover:border-primary/40')}>
                    <a.icon size={20} />{a.label}
                  </Link>
                ))}
              </div>
              <Link href="/wallet#withdraw" className="mt-2.5 flex items-center justify-center gap-2 rounded-2xl border border-accent/50 bg-orange-50 px-4 py-3 text-sm font-extrabold text-accent transition hover:bg-orange-100">
                <Banknote size={18} /> Withdraw cash
              </Link>
              <Link href="/wallet" className="mt-4 inline-flex items-center gap-1 text-sm font-bold text-primary">Open wallet <ArrowRight size={15} /></Link>
            </Card>
          </div>

          <div className="mt-4 grid gap-4 lg:grid-cols-3">
            <Card className="lg:col-span-2 !p-0 overflow-hidden">
              <div className="flex items-center justify-between px-5 pt-5">
                <h2 className="font-extrabold">Recent transactions</h2>
                <Link href="/activity" className="text-sm font-bold text-primary">See all</Link>
              </div>
              {data.recent?.length ? (
                <ul className="divide-y divide-line px-5 py-2">
                  {data.recent.map((t) => (
                    <li key={t.id} className="flex items-center gap-3 py-3">
                      <span className={cn('grid h-10 w-10 shrink-0 place-items-center rounded-full text-sm font-extrabold',
                        t.amountMinor >= 0 ? 'bg-emerald-50 text-success' : 'bg-primary/5 text-primary')}>
                        {t.counterparty?.[0] || 'T'}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-sm font-bold">{t.counterparty}</span>
                        <span className="block truncate text-xs text-muted">{t.detail} · {formatDateTime(t.createdAt)}</span>
                      </span>
                      <span className="text-right">
                        <span className={cn('block text-sm font-extrabold', t.amountMinor >= 0 && 'text-success')}>{t.amountMinor >= 0 ? '+' : ''}{formatMoney(t.amountMinor, t.currency)}</span>
                        <StatusChip status={t.status} />
                      </span>
                    </li>
                  ))}
                </ul>
              ) : <EmptyState icon={Wallet} title="No transactions yet" text="When you pay a merchant or receive money, it will appear here." />}
            </Card>

            <div className="space-y-4">
              <Card className="bg-art-dark !border-0 text-white">
                <h2 className="font-extrabold">Pay at any Tap&Go merchant</h2>
                <p className="mt-1.5 text-sm text-white/75">Restaurants, supermarkets, pharmacies and taxis — scan the code, review, confirm with PIN.</p>
                <Link href="/scan" className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-accent px-4 py-2 text-sm font-bold text-white">Scan to pay <ArrowRight size={15} /></Link>
              </Card>
              <Card>
                <h2 className="font-extrabold">Helpful shortcuts</h2>
                <ul className="mt-3 space-y-2.5 text-sm">
                  <li><Link href="/wallet" className="font-semibold text-primary hover:underline">Fund wallet from Orange Money (sandbox)</Link></li>
                  <li><Link href="/wallet#withdraw" className="font-semibold text-primary hover:underline">Withdraw cash to Orange Money</Link></li>
                  <li><Link href="/cards" className="font-semibold text-primary hover:underline">Freeze or manage my card</Link></li>
                  <li><Link href="/profile" className="font-semibold text-primary hover:underline">Identity verification — Verified</Link></li>
                  <li><Link href="/help" className="font-semibold text-primary hover:underline">Report a problem with a payment</Link></li>
                </ul>
              </Card>
            </div>
          </div>
        </>
      )}
    </motion.div>
  );
}
