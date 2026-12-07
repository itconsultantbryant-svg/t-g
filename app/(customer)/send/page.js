'use client';
import { useState } from 'react';
import { motion } from 'motion/react';
import { ArrowLeftRight, BadgeCheck, Lock } from 'lucide-react';
import { Button, Card, Field, inputCls, PageHeader, Modal, PinPad, Toast } from '../../../components/ui.jsx';
import { Receipt } from '../../../components/payments/Receipt.jsx';
import { apiFetch, newIdempotencyKey } from '../../../lib/utils.js';
import { formatMoney, parseAmountToMinor, demoFeeMinor } from '../../../lib/format.js';

const STEPS = ['Recipient', 'Amount', 'Review', 'Done'];

export default function SendPage() {
  const [step, setStep] = useState(0);
  const [identifier, setIdentifier] = useState('@fatu.k');
  const [recipient, setRecipient] = useState(null);
  const [amount, setAmount] = useState('250');
  const [currency, setCurrency] = useState('LRD');
  const [note, setNote] = useState('');
  const [pinOpen, setPinOpen] = useState(false);
  const [pin, setPin] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [idemKey] = useState(() => newIdempotencyKey());
  const [result, setResult] = useState(null);
  const [toast, setToast] = useState(null);
  const say = (m, e = false) => { setToast({ message: m, error: e }); setTimeout(() => setToast(null), 3200); };

  const minor = parseAmountToMinor(amount, currency);
  const fee = minor ? demoFeeMinor(minor) : 0;

  async function resolveRecipient(e) {
    e.preventDefault(); setError(''); setBusy(true);
    try {
      const r = await apiFetch('/api/transfers/resolve', { method: 'POST', body: { identifier } });
      setRecipient(r.recipient); setStep(1);
    } catch (err) { setError(err.message); } finally { setBusy(false); }
  }

  async function confirm() {
    if (pin.length !== 4) { say('Enter your 4-digit PIN.', true); return; }
    setBusy(true); setError('');
    try {
      const r = await apiFetch('/api/transfers/send', {
        method: 'POST',
        body: { recipientId: recipient.id, amountMinor: minor, currency, note, pin, idempotencyKey: idemKey },
      });
      setResult(r.transaction); setPinOpen(false); setPin(''); setStep(3);
    } catch (err) { setError(err.message); say(err.message, true); }
    finally { setBusy(false); }
  }

  return (
    <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>
      <PageHeader title="Send money" subtitle="Send to a verified Tap&Go handle or phone number. We confirm the person before anything moves." />
      <ol className="mb-5 flex flex-wrap gap-2" aria-label="Progress">
        {STEPS.map((s, i) => (
          <li key={s} className={`rounded-full px-3.5 py-1.5 text-xs font-bold ${i <= step ? 'bg-primary text-white' : 'bg-white border border-line text-muted'}`}>{i + 1}. {s}</li>
        ))}
      </ol>

      {error && step !== 3 && <div role="alert" className="mb-4 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-semibold text-error">{error}</div>}

      {step === 0 && (
        <Card className="max-w-xl">
          <form onSubmit={resolveRecipient} className="space-y-4">
            <Field label="Recipient phone or @handle" htmlFor="recipient" hint="Try @fatu.k, @sekou.d or +231771112233. Demo directory only.">
              <input id="recipient" className={inputCls} value={identifier} onChange={(e) => setIdentifier(e.target.value)} required />
            </Field>
            <Button type="submit" disabled={busy} className="w-full"><BadgeCheck size={16} /> {busy ? 'Checking…' : 'Confirm recipient'}</Button>
          </form>
        </Card>
      )}

      {step === 1 && recipient && (
        <Card className="max-w-xl">
          <div className="flex items-center gap-3 rounded-2xl bg-appbg px-4 py-3">
            <span className="grid h-11 w-11 place-items-center rounded-full bg-primary text-sm font-extrabold text-white">{recipient.name[0]}</span>
            <span><span className="block font-extrabold">{recipient.name}</span><span className="block text-xs text-muted">@{recipient.handle} · {recipient.phone} {recipient.verified ? '· Verified' : '· Not yet verified'}</span></span>
          </div>
          <form className="mt-5 space-y-4" onSubmit={(e) => { e.preventDefault(); if (!minor) return setError('Enter an amount above zero.'); setStep(2); }}>
            <div className="grid grid-cols-2 gap-3">
              <Field label="Amount" htmlFor="amount">
                <input id="amount" className={inputCls} value={amount} onChange={(e) => setAmount(e.target.value)} inputMode="decimal" required />
              </Field>
              <Field label="Currency" htmlFor="currency">
                <select id="currency" className={inputCls} value={currency} onChange={(e) => setCurrency(e.target.value)}>
                  <option value="LRD">LRD — Liberian dollars</option><option value="USD">USD — US dollars</option>
                </select>
              </Field>
            </div>
            <Field label="Note (optional)" htmlFor="note">
              <input id="note" className={inputCls} value={note} onChange={(e) => setNote(e.target.value)} maxLength={140} placeholder="e.g. Lunch money" />
            </Field>
            {minor > 0 && <p className="text-sm text-muted">Fee (demo 1%): <strong className="text-ink">{formatMoney(fee, currency)}</strong> · You’ll pay <strong className="text-ink">{formatMoney(minor + fee, currency)}</strong> total.</p>}
            <div className="flex gap-2">
              <Button type="button" variant="outline" onClick={() => setStep(0)}>Back</Button>
              <Button type="submit" className="flex-1">Review transfer</Button>
            </div>
          </form>
        </Card>
      )}

      {step === 2 && recipient && minor && (
        <Card className="max-w-xl">
          <h2 className="font-extrabold">Review before you send</h2>
          <dl className="mt-4 divide-y divide-line text-sm">
            {[['To', `${recipient.name} (@${recipient.handle})`], ['Amount', formatMoney(minor, currency)], ['Fee', formatMoney(fee, currency)], ['Total debit', formatMoney(minor + fee, currency)], ['Funding wallet', `${currency} wallet`], ['Note', note || '—']].map(([k, v]) => (
              <div key={k} className="flex justify-between py-2.5"><dt className="text-muted">{k}</dt><dd className="font-bold">{v}</dd></div>
            ))}
          </dl>
          <div className="mt-5 flex gap-2">
            <Button variant="outline" onClick={() => setStep(1)}>Back</Button>
            <Button className="flex-1" onClick={() => setPinOpen(true)}><Lock size={16} /> Confirm & enter PIN</Button>
          </div>
        </Card>
      )}

      {step === 3 && result && (
        <div className="max-w-xl space-y-4">
          <Receipt tx={result} onShareNote={() => say('Receipt ready to share.')} />
          <Button variant="outline" onClick={() => { setStep(0); setResult(null); setRecipient(null); setIdentifier(''); }}><ArrowLeftRight size={16} /> Send another</Button>
        </div>
      )}

      <Modal open={pinOpen} onClose={() => setPinOpen(false)} title="Authorize transfer">
        <p className="text-sm text-muted">Confirm with your Tap&Go PIN (demo PIN: <strong className="text-ink">2580</strong>). The server verifies it — the browser never stores it.</p>
        <div className="mt-5"><PinPad value={pin} onChange={setPin} /></div>
        {error && <p role="alert" className="mt-3 text-center text-sm font-semibold text-error">{error}</p>}
        <Button className="mt-5 w-full" disabled={busy || pin.length !== 4} onClick={confirm}><Lock size={16} /> {busy ? 'Sending securely…' : 'Send now'}</Button>
        <p className="mt-2 text-center text-xs text-muted">Double-tap safe: this request carries an idempotency key.</p>
      </Modal>
      <Toast toast={toast} />
    </motion.div>
  );
}
