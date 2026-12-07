'use client';
import { useCallback, useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { ChevronDown, LifeBuoy, Send } from 'lucide-react';
import { Button, Card, Field, inputCls, PageHeader, StatusChip, Toast, SkeletonRows } from '../../../components/ui.jsx';
import { apiFetch, cn } from '../../../lib/utils.js';

const FAQS = [
  { q: 'When is a payment complete?', a: 'Only when the Tap&Go server confirms it and issues a reference. A screenshot or a single “paid” screen on someone’s phone is never proof on its own.' },
  { q: 'What does “processing / unknown” mean?', a: 'The provider hasn’t confirmed yet — for example on a slow network. Don’t pay again until you’ve checked Activity. Our idempotency keys also protect you from double charges.' },
  { q: 'Which currencies can I hold?', a: 'LRD and USD wallets are kept separate. We never combine balances or convert silently — the currency is shown on every balance, fee and receipt.' },
  { q: 'Is this real money?', a: 'No. This build is a sandbox: every balance, transfer and QR is demo data behind a DEMO MODE banner. Live rails need partner, licensing and processor approvals.' },
  { q: 'How does Tap&Go card tap work?', a: 'Card controls (freeze, limits, alerts) work in the sandbox. Contactless tap lights up only after the card processor and merchant terminals are certified.' },
];

export default function HelpPage() {
  const [cases, setCases] = useState(null);
  const [open, setOpen] = useState(0);
  const [topic, setTopic] = useState('');
  const [category, setCategory] = useState('transaction');
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);
  const [toast, setToast] = useState(null);
  const say = (m, e = false) => { setToast({ message: m, error: e }); setTimeout(() => setToast(null), 3400); };

  const load = useCallback(async () => { try { const r = await apiFetch('/api/support'); setCases(r.cases); } catch (e) { say(e.message, true); } }, []);
  useEffect(() => { load(); }, [load]);

  async function submit(e) {
    e.preventDefault(); setBusy(true);
    try {
      const r = await apiFetch('/api/support', { method: 'POST', body: { topic, message, category } });
      say(`Ticket ${r.case.id} created — track it below.`);
      setTopic(''); setMessage(''); load();
    } catch (err) { say(err.message, true); } finally { setBusy(false); }
  }

  return (
    <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>
      <PageHeader title="Help centre" subtitle="Answers first — and a support team in Monrovia when you need a human." />
      <div className="grid gap-4 lg:grid-cols-2">
        <div className="space-y-4">
          <Card>
            <h2 className="font-extrabold">Frequently asked questions</h2>
            <div className="mt-3 divide-y divide-line">
              {FAQS.map((f, i) => (
                <div key={f.q}>
                  <button onClick={() => setOpen(open === i ? -1 : i)} aria-expanded={open === i} className="flex w-full items-center justify-between gap-3 py-3.5 text-left text-sm font-bold">
                    {f.q} <ChevronDown size={17} className={cn('shrink-0 text-primary transition', open === i && 'rotate-180')} />
                  </button>
                  {open === i && <p className="pb-4 text-sm leading-relaxed text-muted">{f.a}</p>}
                </div>
              ))}
            </div>
          </Card>

          <Card>
            <h2 className="flex items-center gap-2 font-extrabold"><LifeBuoy size={18} className="text-primary" /> Your support tickets</h2>
            {!cases ? <div className="mt-4"><SkeletonRows n={2} /></div> : cases.length === 0 ? (
              <p className="mt-2 text-sm text-muted">No tickets yet. Create one using the form — it will show up here instantly (sandbox).</p>
            ) : (
              <ul className="mt-3 space-y-2.5">
                {cases.map((c) => (
                  <li key={c.id} className="rounded-2xl bg-appbg px-4 py-3">
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-sm font-extrabold">{c.id} · {c.topic}</p><StatusChip status={c.status} />
                    </div>
                    <p className="mt-1 text-xs text-muted">{c.category} · Assignee: {c.assignee} · {new Date(c.createdAt).toLocaleString()}</p>
                    <p className="mt-1 text-sm text-muted">{c.message}</p>
                  </li>
                ))}
              </ul>
            )}
          </Card>
        </div>

        <Card>
          <h2 className="font-extrabold">Contact support</h2>
          <form onSubmit={submit} className="mt-4 space-y-4">
            <Field label="Topic" htmlFor="topic"><input id="topic" className={inputCls} value={topic} onChange={(e) => setTopic(e.target.value)} placeholder="e.g. Payment shows pending" required /></Field>
            <Field label="Category" htmlFor="cat">
              <select id="cat" className={inputCls} value={category} onChange={(e) => setCategory(e.target.value)}>
                <option value="transaction">Transaction problem</option><option value="card">Card issue</option><option value="account">Account & PIN</option><option value="fraud">Fraud / security</option><option value="merchant">Merchant issue</option><option value="other">Something else</option>
              </select>
            </Field>
            <Field label="How can we help?" htmlFor="msg"><textarea id="msg" className={cn(inputCls, 'min-h-32')} value={message} onChange={(e) => setMessage(e.target.value)} placeholder="Include the transaction reference if you have one. Never share your PIN or OTP code." required /></Field>
            <Button type="submit" className="w-full" disabled={busy}><Send size={16} /> {busy ? 'Sending…' : 'Send message'}</Button>
            <p className="text-xs text-muted">Demo SLA: we acknowledge within one business day (sandbox). For fraud or a lost card, pick “Card issue”/“Fraud” so it escalates first.</p>
          </form>
        </Card>
      </div>
      <Toast toast={toast} />
    </motion.div>
  );
}
