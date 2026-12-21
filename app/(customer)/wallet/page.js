'use client';
import { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { Landmark, Smartphone, ArrowLeftRight, Banknote, CheckCircle2, XCircle, Clock3, Lock } from 'lucide-react';
import { Button, Card, Field, inputCls, PageHeader, StatusChip, Toast, Modal, PinPad, SkeletonRows } from '../../../components/ui.jsx';
import { apiFetch, newIdempotencyKey, cn } from '../../../lib/utils.js';
import { formatMoney, parseAmountToMinor, demoFeeMinor } from '../../../lib/format.js';

const FUND_PROVIDERS = [
  { id: 'orange_money', icon: Smartphone, name: 'Orange Money', desc: 'Sandbox — signed webhook approval.', enabled: true },
  { id: 'mtn_momo', icon: Smartphone, name: 'MTN MoMo', desc: 'Sandbox — signed webhook approval.', enabled: true },
  { id: 'bank_transfer', icon: Landmark, name: 'Bank transfer', desc: 'Not yet enabled.', enabled: false },
  { id: 'tapgo_wallet', icon: ArrowLeftRight, name: 'Tap&Go wallet transfer', desc: 'Use Send money instead.', enabled: true },
];
const WITHDRAW_PROVIDERS = [
  { id: 'orange_money', icon: Smartphone, name: 'Orange Money', desc: 'Sandbox payout — confirmed by webhook.' },
  { id: 'mtn_momo', icon: Smartphone, name: 'MTN MoMo', desc: 'Sandbox payout — confirmed by webhook.' },
  { id: 'bank_transfer', icon: Landmark, name: 'Bank transfer', desc: 'Not yet enabled.', enabled: false },
];
const providerName = (id) => WITHDRAW_PROVIDERS.find((x) => x.id === id)?.name || FUND_PROVIDERS.find((x) => x.id === id)?.name || id;

export default function WalletPage() {
  const [wallets, setWallets] = useState(null);
  const [tab, setTab] = useState('add'); // add | withdraw
  const [provider, setProvider] = useState('orange_money');
  const [amount, setAmount] = useState('1000');
  const [currency, setCurrency] = useState('LRD');
  const [phone, setPhone] = useState('');
  const [intent, setIntent] = useState(null);
  const [busy, setBusy] = useState(false);
  const [pinOpen, setPinOpen] = useState(false);
  const [pin, setPin] = useState('');
  const [wdOutcome, setWdOutcome] = useState('success');
  const [idem] = useState(() => newIdempotencyKey() + '-wd');
  const [toast, setToast] = useState(null);
  const say = (m, e = false) => { setToast({ message: m, error: e }); setTimeout(() => setToast(null), 3600); };

  async function load() { try { const r = await apiFetch('/api/wallet'); setWallets(r.wallets); } catch (e) { say(e.message, true); } }
  useEffect(() => { load(); }, []);
  // Deep link /wallet#withdraw from Home
  useEffect(() => { if (window.location.hash === '#withdraw') setTab('withdraw'); }, []);

  const minor = parseAmountToMinor(amount, currency);
  const wdFee = minor ? demoFeeMinor(minor) : 0;
  const balance = wallets?.[currency]?.balanceMinor ?? 0;

  async function createIntent(outcome) {
    setBusy(true);
    try {
      const r = await apiFetch('/api/funding/intents', { method: 'POST', body: { provider, amountMinor: minor, currency, phone } });
      const payload = { fundingId: r.intent.id, outcome };
      const res = await fetch('/api/funding/webhook', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'x-demo-signature': r.demoWebhook.signature },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Webhook failed');
      setIntent(data.intent);
      say(data.intent.status === 'successful' ? 'Wallet funded.' : 'Funding failed — nothing was credited.', data.intent.status !== 'successful');
      load();
    } catch (e) { say(e.message, true); } finally { setBusy(false); }
  }

  async function confirmWithdrawal() {
    if (pin.length !== 4) return say('Enter your 4-digit PIN.', true);
    setBusy(true);
    try {
      const r = await apiFetch('/api/withdrawals/intents', {
        method: 'POST',
        body: { provider, amountMinor: minor, currency, destination: phone, pin, idempotencyKey: idem },
      });
      const finalOutcome = wdOutcome;
      const payload = { withdrawalId: r.intent.id, outcome: finalOutcome };
      // Provider decision arrives via the signed webhook (sandbox simulation).
      const res = await fetch('/api/withdrawals/webhook', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'x-demo-signature': r.demoWebhook.signature },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Provider webhook failed');
      setIntent(data.intent);
      setPinOpen(false); setPin('');
      say(data.intent.status === 'successful' ? 'Cash sent — confirmed by provider.' : 'Withdrawal failed — nothing was debited.', data.intent.status !== 'successful');
      load();
    } catch (e) { say(e.message, true); } finally { setBusy(false); }
  }

  const intentIcon = intent?.status === 'successful' ? <CheckCircle2 className="text-success" size={22} />
    : intent?.status === 'failed' ? <XCircle className="text-error" size={22} /> : <Clock3 className="text-accent" size={22} />;

  return (
    <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>
      <PageHeader title="My wallet" />
      <div className="grid gap-4 lg:grid-cols-2">
        <div className="space-y-4">
          <Card>
            <h2 className="font-extrabold">Balances</h2>
            {!wallets ? <div className="mt-4"><SkeletonRows n={2} /></div> : (
              <div className="mt-3 space-y-3">
                {Object.values(wallets).map((w) => (
                  <div key={w.currency} className="flex items-center justify-between rounded-2xl bg-appbg px-4 py-3.5">
                    <span><span className="block font-extrabold">{w.currency}</span><span className="block text-xs text-muted">{w.currency === 'LRD' ? 'Liberian dollars' : 'US dollars'}</span></span>
                    <span className="text-lg font-extrabold">{formatMoney(w.balanceMinor, w.currency)}</span>
                  </div>
                ))}
              </div>
            )}
          </Card>
          <Card>
            <h2 className="flex items-center gap-2 font-extrabold"><Banknote size={18} className="text-primary" /> Cash-out</h2>
            <p className="mt-1.5 text-sm text-muted">Withdraw to Orange Money or MTN MoMo (sandbox). Debit posts only after provider confirmation.</p>
            <Button variant="accent" className="mt-3.5" onClick={() => setTab('withdraw')}><Banknote size={16} /> Withdraw cash</Button>
          </Card>
        </div>

        <Card>
          <div className="grid grid-cols-2 rounded-full bg-appbg p-1" role="tablist" aria-label="Wallet actions">
            {[{ v: 'add', label: 'Add money' }, { v: 'withdraw', label: 'Withdraw' }].map((t) => (
              <button key={t.v} role="tab" aria-selected={tab === t.v} onClick={() => { setTab(t.v); setIntent(null); setProvider('orange_money'); }}
                className={cn('rounded-full py-2.5 text-sm font-extrabold transition', tab === t.v ? 'bg-primary text-white shadow-sm' : 'text-muted hover:text-ink')}>
                {t.label}
              </button>
            ))}
          </div>

          {tab === 'add' ? (
            <>
              <h2 className="mt-5 font-extrabold">Add money</h2>
              <div className="mt-3.5 space-y-2.5" role="radiogroup" aria-label="Funding source">
                {FUND_PROVIDERS.map((p) => (
                  <label key={p.id} className={cn('flex cursor-pointer items-start gap-3 rounded-2xl border px-4 py-3.5 transition', provider === p.id ? 'border-primary bg-primary/5' : 'border-line hover:border-primary/40', !p.enabled && 'cursor-not-allowed opacity-55')}>
                    <input type="radio" name="provider" disabled={!p.enabled} checked={provider === p.id} onChange={() => setProvider(p.id)} className="mt-1 accent-[#5526C7]" />
                    <p.icon className="mt-0.5 text-primary" size={20} />
                    <span className="flex-1">
                      <span className="block text-sm font-extrabold">{p.name} {!p.enabled && <span className="ml-1 rounded-full border border-line bg-appbg px-2 py-0.5 text-[10px] font-bold text-muted">NOT ENABLED</span>}</span>
                      <span className="mt-0.5 block text-xs text-muted">{p.desc}</span>
                    </span>
                  </label>
                ))}
              </div>
              {provider === 'tapgo_wallet' ? (
                <div className="mt-4">
                  <p className="text-sm text-muted">Receive from another Tap&Go wallet via Send money.</p>
                  <Button className="mt-3" onClick={() => (location.href = '/send')}>Go to Send money</Button>
                </div>
              ) : (
                <form className="mt-5 space-y-4" onSubmit={(e) => { e.preventDefault(); if (minor) createIntent('success'); }}>
                  <div className="grid grid-cols-2 gap-3">
                    <Field label="Amount" htmlFor="amt"><input id="amt" className={inputCls} value={amount} onChange={(e) => setAmount(e.target.value)} inputMode="decimal" required /></Field>
                    <Field label="Currency" htmlFor="cur"><select id="cur" className={inputCls} value={currency} onChange={(e) => setCurrency(e.target.value)}><option>LRD</option><option>USD</option></select></Field>
                  </div>
                  <Field label={`${providerName(provider)} number`} htmlFor="phone">
                    <input id="phone" className={inputCls} value={phone} onChange={(e) => setPhone(e.target.value)} inputMode="tel" placeholder="+231…" />
                  </Field>
                  <div className="flex flex-wrap gap-2">
                    <Button type="submit" disabled={busy || !minor || !phone}><CheckCircle2 size={16} /> {busy ? 'Processing…' : 'Add money (demo)'}</Button>
                    <Button type="button" variant="outline" disabled={busy || !minor || !phone} onClick={() => createIntent('failed')}><XCircle size={16} /> Simulate failure</Button>
                  </div>
                </form>
              )}
            </>
          ) : (
            <>
              <h2 id="withdraw" className="mt-5 flex items-center gap-2 font-extrabold"><Banknote size={18} className="text-primary" /> Withdraw cash</h2>
              <div className="mt-3.5 space-y-2.5" role="radiogroup" aria-label="Cash-out destination">
                {WITHDRAW_PROVIDERS.map((p) => (
                  <label key={p.id} className={cn('flex cursor-pointer items-start gap-3 rounded-2xl border px-4 py-3.5 transition', provider === p.id ? 'border-primary bg-primary/5' : 'border-line hover:border-primary/40', p.enabled === false && 'cursor-not-allowed opacity-55')}>
                    <input type="radio" name="wd-provider" disabled={p.enabled === false} checked={provider === p.id} onChange={() => setProvider(p.id)} className="mt-1 accent-[#5526C7]" />
                    <p.icon className="mt-0.5 text-primary" size={20} />
                    <span className="flex-1">
                      <span className="block text-sm font-extrabold">{p.name} {p.enabled === false && <span className="ml-1 rounded-full border border-line bg-appbg px-2 py-0.5 text-[10px] font-bold text-muted">NOT ENABLED</span>}</span>
                      <span className="mt-0.5 block text-xs text-muted">{p.desc}</span>
                    </span>
                  </label>
                ))}
              </div>
              <form className="mt-5 space-y-4" onSubmit={(e) => { e.preventDefault(); if (minor) setPinOpen(true); }}>
                <div className="grid grid-cols-2 gap-3">
                  <Field label="Amount" htmlFor="wd-amt"><input id="wd-amt" className={inputCls} value={amount} onChange={(e) => setAmount(e.target.value)} inputMode="decimal" required /></Field>
                  <Field label="Currency" htmlFor="wd-cur"><select id="wd-cur" className={inputCls} value={currency} onChange={(e) => setCurrency(e.target.value)}><option>LRD</option><option>USD</option></select></Field>
                </div>
                <Field label={`${providerName(provider)} number`} htmlFor="wd-phone" hint="Sandbox only — no real money moves.">
                  <input id="wd-phone" className={inputCls} value={phone} onChange={(e) => setPhone(e.target.value)} inputMode="tel" placeholder="+231…" required />
                </Field>
                {minor > 0 && (
                  <p className="text-sm text-muted">
                    You’ll receive <strong className="text-ink">{formatMoney(minor, currency)}</strong> · fee <strong className="text-ink">{formatMoney(wdFee, currency)}</strong> ·
                    total debit <strong className="text-ink">{formatMoney(minor + wdFee, currency)}</strong>
                  </p>
                )}
                {minor > 0 && minor + wdFee > balance && (
                  <p role="alert" className="rounded-2xl border border-red-200 bg-red-50 px-4 py-2.5 text-sm font-semibold text-error">
                    Exceeds your {currency} balance ({formatMoney(balance, currency)}).
                  </p>
                )}
                <label className="flex items-start gap-2.5 rounded-2xl bg-appbg px-4 py-3 text-sm">
                  <input type="checkbox" checked={wdOutcome === 'failed'} onChange={(e) => setWdOutcome(e.target.checked ? 'failed' : 'success')} className="mt-0.5 accent-[#5526C7]" />
                  <span>Simulate provider declining this payout</span>
                </label>
                <Button type="submit" variant="accent" className="w-full" disabled={busy || !minor || !phone || minor + wdFee > balance}>
                  <Lock size={16} /> Review &amp; confirm with PIN
                </Button>
              </form>
            </>
          )}

          <p className="mt-3 text-xs text-muted">{tab === 'add' ? 'Credit posts only after the signed webhook confirms.' : 'Debit posts only after the signed webhook confirms.'}</p>

          {intent && (
            <div className="mt-4 flex items-center gap-3 rounded-2xl border border-line px-4 py-3.5" role="status">
              {intentIcon}
              <span className="flex-1 text-sm"><strong>{intent.ref}</strong> · {formatMoney(intent.amountMinor, intent.currency)} via {providerName(intent.provider)}</span>
              <StatusChip status={intent.status} />
            </div>
          )}
        </Card>
      </div>

      <Modal open={pinOpen} onClose={() => setPinOpen(false)} title="Confirm withdrawal">
        <p className="text-sm text-muted">
          Send <strong className="text-ink">{formatMoney(minor || 0, currency)}</strong> to <strong className="text-ink">{phone}</strong> via {providerName(provider)} (sandbox).
          Total debit <strong className="text-ink">{formatMoney((minor || 0) + wdFee, currency)}</strong> incl. fee.
        </p>
        <div className="mt-5"><PinPad value={pin} onChange={setPin} /></div>
        <Button className="mt-5 w-full" disabled={busy || pin.length !== 4} onClick={confirmWithdrawal}>
          <Lock size={16} /> {busy ? 'Sending…' : 'Withdraw now'}
        </Button>
        <p className="mt-2 text-center text-xs text-muted">PIN verified on the server. Double-tap safe (idempotency key).</p>
      </Modal>
      <Toast toast={toast} />
    </motion.div>
  );
}
