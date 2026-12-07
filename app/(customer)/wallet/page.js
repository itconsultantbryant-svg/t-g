'use client';
import { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { Landmark, Smartphone, ArrowLeftRight, Ban, CheckCircle2, XCircle, Clock3, FlaskConical } from 'lucide-react';
import { Button, Card, Field, inputCls, PageHeader, StatusChip, Toast, SkeletonRows } from '../../../components/ui.jsx';
import { apiFetch } from '../../../lib/utils.js';
import { formatMoney, parseAmountToMinor } from '../../../lib/format.js';

const PROVIDERS = [
  { id: 'orange_money', icon: Smartphone, name: 'Orange Money', desc: 'Sandbox adapter — approval simulated by a signed webhook.', enabled: true },
  { id: 'bank_transfer', icon: Landmark, name: 'Bank transfer', desc: 'Waiting on partner & settlement approvals (feature-flagged off).', enabled: false },
  { id: 'tapgo_wallet', icon: ArrowLeftRight, name: 'Tap&Go wallet transfer', desc: 'Enabled — use Send money to move funds between Tap&Go wallets.', enabled: true, link: '/send' },
];

export default function WalletPage() {
  const [wallets, setWallets] = useState(null);
  const [provider, setProvider] = useState('orange_money');
  const [amount, setAmount] = useState('1000');
  const [currency, setCurrency] = useState('LRD');
  const [phone, setPhone] = useState('+231770102030');
  const [intent, setIntent] = useState(null);
  const [busy, setBusy] = useState(false);
  const [toast, setToast] = useState(null);
  const say = (m, e = false) => { setToast({ message: m, error: e }); setTimeout(() => setToast(null), 3600); };

  async function load() { try { const r = await apiFetch('/api/wallet'); setWallets(r.wallets); } catch (e) { say(e.message, true); } }
  useEffect(() => { load(); }, []);

  const minor = parseAmountToMinor(amount, currency);

  async function createIntent(outcome) {
    setBusy(true);
    try {
      const r = await apiFetch('/api/funding/intents', { method: 'POST', body: { provider, amountMinor: minor, currency, phone } });
      setIntent({ ...r.intent, outcome });
      // Simulate the provider decision arriving via signed webhook.
      const payload = { fundingId: r.intent.id, outcome };
      const res = await fetch('/api/funding/webhook', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'x-demo-signature': r.demoWebhook.signature },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Webhook failed');
      setIntent(data.intent);
      if (data.intent.status === 'successful') say('Wallet funded — confirmed by provider webhook (sandbox).');
      else if (data.intent.status === 'failed') say('Funding failed at the provider. Nothing was credited.', true);
      load();
    } catch (e) { say(e.message, true); } finally { setBusy(false); }
  }

  return (
    <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>
      <PageHeader title="My wallet" subtitle="Fund in LRD or USD. Wallet credit happens only after a signed provider webhook — never from this screen alone." />
      <div className="grid gap-4 lg:grid-cols-2">
        <div className="space-y-4">
          <Card>
            <h2 className="font-extrabold">Balances by currency</h2>
            {!wallets ? <div className="mt-4"><SkeletonRows n={2} /></div> : (
              <div className="mt-3 space-y-3">
                {Object.values(wallets).map((w) => (
                  <div key={w.currency} className="flex items-center justify-between rounded-2xl bg-appbg px-4 py-3.5">
                    <span><span className="block font-extrabold">{w.currency}</span><span className="block text-xs text-muted">{w.currency === 'LRD' ? 'Liberian dollars' : 'US dollars'} · ledger-derived</span></span>
                    <span className="text-lg font-extrabold">{formatMoney(w.balanceMinor, w.currency)}</span>
                  </div>
                ))}
              </div>
            )}
            <p className="mt-3 rounded-2xl bg-orange-50 border border-orange-200 px-4 py-3 text-xs leading-relaxed text-ink">
              <Ban size={13} className="mr-1 inline text-accent" />
              Cash-out / withdrawal is intentionally not available yet — policy, partner rails, fees and limits must be defined first.
            </p>
          </Card>
        </div>

        <Card>
          <h2 className="font-extrabold">Add money</h2>
          <div className="mt-4 space-y-2.5" role="radiogroup" aria-label="Funding source">
            {PROVIDERS.map((p) => (
              <label key={p.id} className={`flex cursor-pointer items-start gap-3 rounded-2xl border px-4 py-3.5 transition ${provider === p.id ? 'border-primary bg-primary/5' : 'border-line hover:border-primary/40'} ${!p.enabled ? 'opacity-55 cursor-not-allowed' : ''}`}>
                <input type="radio" name="provider" value={p.id} disabled={!p.enabled} checked={provider === p.id} onChange={() => setProvider(p.id)} className="mt-1 accent-[#5526C7]" />
                <p.icon className="mt-0.5 text-primary" size={20} />
                <span className="flex-1">
                  <span className="block text-sm font-extrabold">{p.name} {!p.enabled && <span className="ml-1 rounded-full bg-appbg border border-line px-2 py-0.5 text-[10px] font-bold text-muted">NOT ENABLED</span>}</span>
                  <span className="mt-0.5 block text-xs text-muted">{p.desc}</span>
                </span>
              </label>
            ))}
          </div>

          {provider === 'tapgo_wallet' ? (
            <div className="mt-4">
              <p className="text-sm text-muted">Use Send money to receive from another Tap&Go wallet, or ask a friend to send to your handle <strong className="text-ink">@hawa.k</strong>.</p>
              <Button className="mt-3" onClick={() => (location.href = '/send')}>Go to Send money</Button>
            </div>
          ) : (
            <form className="mt-5 space-y-4" onSubmit={(e) => { e.preventDefault(); if (minor) createIntent('success'); }}>
              <div className="grid grid-cols-2 gap-3">
                <Field label="Amount" htmlFor="amt"><input id="amt" className={inputCls} value={amount} onChange={(e) => setAmount(e.target.value)} inputMode="decimal" required /></Field>
                <Field label="Currency" htmlFor="cur">
                  <select id="cur" className={inputCls} value={currency} onChange={(e) => setCurrency(e.target.value)}><option>LRD</option><option>USD</option></select>
                </Field>
              </div>
              {provider === 'orange_money' && (
                <Field label="Orange Money number" htmlFor="phone" hint="Sandbox only — no real money moves.">
                  <input id="phone" className={inputCls} value={phone} onChange={(e) => setPhone(e.target.value)} inputMode="tel" />
                </Field>
              )}
              {minor > 0 && <p className="text-sm text-muted">You’ll receive <strong className="text-ink">{formatMoney(minor, currency)}</strong> {provider === 'orange_money' && <>· fee (demo 0.5%) <strong className="text-ink">{formatMoney(Math.round(minor * 0.005), currency)}</strong></>}</p>}
              <div className="flex flex-wrap gap-2">
                <Button type="submit" disabled={busy || !minor}><CheckCircle2 size={16} /> {busy ? 'Processing…' : 'Approve (demo) & fund'}</Button>
                <Button type="button" variant="outline" disabled={busy || !minor} onClick={() => createIntent('failed')}><XCircle size={16} /> Simulate provider failure</Button>
              </div>
            </form>
          )}

          <div className="mt-5 rounded-2xl border border-dashed border-line bg-appbg px-4 py-3 text-xs leading-relaxed text-muted">
            <FlaskConical size={13} className="mr-1 inline text-accent" />
            Sandbox controls: the buttons above call a signed demo webhook (<code className="font-mono">/api/funding/webhook</code>). The wallet is credited only inside that handler after HMAC validation — exactly like production provider callbacks.
          </div>

          {intent && (
            <div className="mt-4 flex items-center gap-3 rounded-2xl border border-line px-4 py-3.5" role="status">
              {intent.status === 'successful' ? <CheckCircle2 className="text-success" size={22} /> : intent.status === 'failed' ? <XCircle className="text-error" size={22} /> : <Clock3 className="text-accent" size={22} />}
              <span className="flex-1 text-sm"><strong>{intent.ref}</strong> · {formatMoney(intent.amountMinor, intent.currency)} via {intent.provider.replace('_', ' ')}</span>
              <StatusChip status={intent.status} />
            </div>
          )}
        </Card>
      </div>
      <Toast toast={toast} />
    </motion.div>
  );
}
