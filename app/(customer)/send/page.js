'use client';
import { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { ArrowLeftRight, BadgeCheck, Lock, Nfc, Search, Users } from 'lucide-react';
import { Button, Card, Field, inputCls, PageHeader, Modal, PinPad, Toast } from '../../../components/ui.jsx';
import { Receipt } from '../../../components/payments/Receipt.jsx';
import { apiFetch, newIdempotencyKey, cn } from '../../../lib/utils.js';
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
  const [method, setMethod] = useState('contact'); // contact | tap
  const [contacts, setContacts] = useState([]);
  const [contactQ, setContactQ] = useState('');
  const [tapCode, setTapCode] = useState('');
  const [tapSession, setTapSession] = useState(null);
  const [tapIdem] = useState(() => newIdempotencyKey() + '-tap');
  const [result, setResult] = useState(null);
  const [toast, setToast] = useState(null);
  const say = (m, e = false) => { setToast({ message: m, error: e }); setTimeout(() => setToast(null), 3200); };

  const minor = parseAmountToMinor(amount, currency);
  const fee = minor ? demoFeeMinor(minor) : 0;

  useEffect(() => {
    const t = setTimeout(async () => {
      try { const r = await apiFetch(`/api/transfers/contacts?q=${encodeURIComponent(contactQ)}`); setContacts(r.contacts || []); } catch {}
    }, 160);
    return () => clearTimeout(t);
  }, [contactQ]);

  async function pickContact(c) {
    setIdentifier(`@${c.handle}`);
    setError(''); setBusy(true);
    try {
      const r = await apiFetch('/api/transfers/resolve', { method: 'POST', body: { identifier: `@${c.handle}` } });
      setRecipient(r.recipient); setStep(1);
    } catch (err) { setError(err.message); } finally { setBusy(false); }
  }

  async function resolveRecipient(e) {
    e.preventDefault(); setError(''); setBusy(true);
    try {
      const r = await apiFetch('/api/transfers/resolve', { method: 'POST', body: { identifier } });
      setRecipient(r.recipient); setStep(1);
    } catch (err) { setError(err.message); } finally { setBusy(false); }
  }

  async function resolveTap(e) {
    e.preventDefault(); setError(''); setBusy(true);
    try {
      const r = await apiFetch('/api/tap/resolve', { method: 'POST', body: { code: tapCode } });
      setTapSession(r.session);
      setRecipient(r.session.receiver);
      if (r.session.amountMinor) { setAmount(String(r.session.amountMinor / 100)); setCurrency(r.session.currency); }
      setStep(1);
    } catch (err) { setError(err.message); } finally { setBusy(false); }
  }

  async function readNfcTap() {
    if (!('NDEFReader' in window)) return say('NFC isn’t supported here — type the 6-digit code instead.', true);
    try {
      say('Hold your phone against theirs…');
      const reader = new window.NDEFReader();
      reader.onreading = (ev) => {
        try {
          const text = new TextDecoder().decode(ev.message.records[0].data || new Uint8Array());
          const code = (text.match(/\d{6}/) || [])[0] || text.replace('TAPGO:', '').trim();
          if (code) { setTapCode(code); say(`Tap code ${code} received — confirm recipient.`); }
        } catch {}
      };
      await reader.scan();
    } catch { say('NFC read failed — type the code instead.', true); }
  }

  async function confirm() {
    if (pin.length !== 4) { say('Enter your 4-digit PIN.', true); return; }
    setBusy(true); setError('');
    try {
      const r = method === 'tap' && tapSession
        ? await apiFetch('/api/tap/claim', { method: 'POST', body: { sessionId: tapSession.id, code: tapSession.code, amountMinor: minor, pin, idempotencyKey: tapIdem } })
        : await apiFetch('/api/transfers/send', {
            method: 'POST',
            body: { recipientId: recipient.id, amountMinor: minor, currency, note, pin, idempotencyKey: idemKey },
          });
      setResult(r.transaction); setPinOpen(false); setPin(''); setStep(3);
    } catch (err) { setError(err.message); say(err.message, true); }
    finally { setBusy(false); }
  }

  return (
    <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>
      <PageHeader title="Send money" />
      <ol className="mb-5 flex flex-wrap gap-2" aria-label="Progress">
        {STEPS.map((s, i) => (
          <li key={s} className={`rounded-full px-3.5 py-1.5 text-xs font-bold ${i <= step ? 'bg-primary text-white' : 'bg-white border border-line text-muted'}`}>{i + 1}. {s}</li>
        ))}
      </ol>

      {error && step !== 3 && <div role="alert" className="mb-4 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-semibold text-error">{error}</div>}

      {step === 0 && (
        <div className="max-w-xl space-y-4">
          <div className="grid grid-cols-2 rounded-full bg-white border border-line p-1 shadow-card" role="tablist" aria-label="Send method">
            {[{ v: 'contact', label: 'To a person', icon: Users }, { v: 'tap', label: 'Tap / code', icon: Nfc }].map((m) => (
              <button key={m.v} role="tab" aria-selected={method === m.v} onClick={() => { setMethod(m.v); setError(''); }}
                className={cn('flex items-center justify-center gap-2 rounded-full py-2.5 text-sm font-extrabold transition', method === m.v ? 'bg-primary text-white shadow-sm' : 'text-muted hover:text-ink')}>
                <m.icon size={16} /> {m.label}
              </button>
            ))}
          </div>

          {method === 'contact' ? (
            <Card>
              <form onSubmit={resolveRecipient} className="space-y-4">
                <Field label="Phone or @handle" htmlFor="recipient">
                  <input id="recipient" className={inputCls} value={identifier} onChange={(e) => setIdentifier(e.target.value)} required placeholder="@handle or +231…" />
                </Field>
                <Button type="submit" disabled={busy} className="w-full"><BadgeCheck size={16} /> {busy ? 'Checking…' : 'Confirm recipient'}</Button>
              </form>
              <div className="mt-5 border-t border-line pt-4">
                <p className="flex items-center gap-2 text-sm font-extrabold"><Users size={16} className="text-primary" /> Tap&Go contacts</p>
                <span className="relative mt-2.5 block">
                  <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted" />
                  <input className={cn(inputCls, 'pl-10')} value={contactQ} onChange={(e) => setContactQ(e.target.value)} placeholder="Search name, @handle or number" aria-label="Search contacts" />
                </span>
                <ul className="mt-2.5 max-h-64 space-y-1 overflow-y-auto">
                  {contacts.map((c) => (
                    <li key={c.id}>
                      <button type="button" onClick={() => pickContact(c)} disabled={busy}
                        className="flex w-full items-center gap-3 rounded-2xl px-3 py-2.5 text-left transition hover:bg-primary/5">
                        <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-primary/10 text-xs font-extrabold text-primary">{c.name[0]}</span>
                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-sm font-bold">{c.name}</span>
                          <span className="block text-xs text-muted">@{c.handle} · {c.phone}{c.verified ? ' · Verified' : ''}</span>
                        </span>
                      </button>
                    </li>
                  ))}
                  {contacts.length === 0 && <li className="px-3 py-4 text-sm text-muted">No contacts match.</li>}
                </ul>
              </div>
            </Card>
          ) : (
            <Card>
              <p className="text-sm text-muted">Tap phones together (NFC), scan their QR, or type the 6-digit code from their Receive screen. You confirm with your PIN before anything sends.</p>
              <form onSubmit={resolveTap} className="mt-4 space-y-4">
                <Field label="Tap code" htmlFor="tap-code" hint="From the receiver’s “Tap to receive” screen. Expires in 2 minutes.">
                  <input id="tap-code" className={cn(inputCls, 'font-mono text-center text-xl tracking-[.3em]')} value={tapCode}
                    onChange={(e) => setTapCode(e.target.value.replace(/\D/g, '').slice(0, 6))} inputMode="numeric" placeholder="••••••" required />
                </Field>
                <div className="flex gap-2">
                  <Button type="button" variant="outline" className="flex-1" onClick={readNfcTap}><Nfc size={16} /> Tap phones</Button>
                  <Button type="submit" disabled={busy || tapCode.length !== 6} className="flex-1"><BadgeCheck size={16} /> {busy ? 'Checking…' : 'Confirm recipient'}</Button>
                </div>
              </form>
            </Card>
          )}
        </div>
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
          <Button variant="outline" onClick={() => { setStep(0); setResult(null); setRecipient(null); setIdentifier(''); setTapSession(null); setTapCode(''); }}><ArrowLeftRight size={16} /> Send another</Button>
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
