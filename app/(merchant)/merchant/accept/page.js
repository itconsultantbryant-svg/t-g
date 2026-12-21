'use client';
import { useCallback, useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import Image from 'next/image';
import { QrCode, Clock3, CheckCircle2, XCircle, Printer, Play } from 'lucide-react';
import { Button, Card, Field, inputCls, PageHeader, StatusChip, Modal, Toast } from '../../../../components/ui.jsx';
import { DemoQr } from '../../../../components/Qr.jsx';
import { LogoReversed } from '../../../../components/brand/Brand.jsx';
import { apiFetch, newIdempotencyKey } from '../../../../lib/utils.js';
import { formatMoney, parseAmountToMinor } from '../../../../lib/format.js';

export default function AcceptPage() {
  const [amount, setAmount] = useState('1850');
  const [currency, setCurrency] = useState('LRD');
  const [reference, setReference] = useState('');
  const [expiry, setExpiry] = useState(10);
  const [intent, setIntent] = useState(null);
  const [busy, setBusy] = useState(false);
  const [toast, setToast] = useState(null);
  const [staticOpen, setStaticOpen] = useState(false);
  const pollRef = useRef(null);
  const say = (m, e = false) => { setToast({ message: m, error: e }); setTimeout(() => setToast(null), 3400); };

  const stopPoll = () => { if (pollRef.current) clearInterval(pollRef.current); pollRef.current = null; };
  useEffect(() => () => stopPoll(), []);

  const poll = useCallback((code) => {
    stopPoll();
    pollRef.current = setInterval(async () => {
      try {
        const r = await apiFetch(`/api/payments/intents/${code}`);
        setIntent(r.intent);
        if (['paid', 'expired', 'cancelled'].includes(r.intent.status)) stopPoll();
      } catch { /* keep waiting until expiry */ }
    }, 2000);
  }, []);

  async function create(e) {
    e.preventDefault();
    const minor = parseAmountToMinor(amount, currency);
    if (!minor) return say('Enter an amount above zero.', true);
    setBusy(true);
    try {
      const r = await apiFetch('/api/payments/intents', { method: 'POST', body: { amountMinor: minor, currency, reference, expiryMinutes: Number(expiry) } });
      setIntent(r.intent); poll(r.intent.code);
      say('Payment code created. Waiting for the customer to pay…');
    } catch (err) { say(err.message, true); } finally { setBusy(false); }
  }

  async function simulateCustomerPay() {
    if (!intent) return;
    setBusy(true);
    try {
      const r = await apiFetch('/api/payments/authorize', { method: 'POST', body: { code: intent.code, currency: intent.currency, pin: '2580', idempotencyKey: newIdempotencyKey(), simulateDelay: false } });
      setIntent(r.intent); stopPoll();
      say(`Customer payment confirmed by server: ${r.transaction.ref}`);
    } catch (e) { say(e.message, true); } finally { setBusy(false); }
  }

  const statusMeta = {
    pending: { icon: Clock3, cls: 'text-accent', text: 'Waiting for customer… this screen updates only when the Tap&Go server confirms.' },
    processing: { icon: Clock3, cls: 'text-accent', text: 'Customer is paying — confirmation pending.' },
    paid: { icon: CheckCircle2, cls: 'text-success', text: 'Paid — confirmed by Tap&Go server. You can serve the customer.' },
    expired: { icon: XCircle, cls: 'text-error', text: 'This code expired before payment. Create a new one.' },
    cancelled: { icon: XCircle, cls: 'text-error', text: 'Cancelled by the customer.' },
  };
  const meta = intent ? statusMeta[intent.status] || statusMeta.pending : null;

  return (
    <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>
      <PageHeader title="Accept payment" subtitle="Create a dynamic QR for any amount. Merchant confirmation comes from the Tap&Go backend — never from the customer’s screen." />
      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <h2 className="flex items-center gap-2 font-extrabold"><QrCode size={19} className="text-primary" /> New payment code</h2>
          <form onSubmit={create} className="mt-4 space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <Field label="Amount" htmlFor="amt"><input id="amt" className={inputCls} value={amount} onChange={(e) => setAmount(e.target.value)} inputMode="decimal" required /></Field>
              <Field label="Currency" htmlFor="cur"><select id="cur" className={inputCls} value={currency} onChange={(e) => setCurrency(e.target.value)}><option>LRD</option><option>USD</option></select></Field>
            </div>
            <Field label="Order reference (optional)" htmlFor="ref" hint="Printed on the receipt — e.g. table 4, invoice #118."><input id="ref" className={inputCls} value={reference} onChange={(e) => setReference(e.target.value)} placeholder="Table 4" /></Field>
            <Field label="Code expires after" htmlFor="exp">
              <select id="exp" className={inputCls} value={expiry} onChange={(e) => setExpiry(e.target.value)}><option value={5}>5 minutes</option><option value={10}>10 minutes</option><option value={30}>30 minutes</option></select>
            </Field>
            <Button type="submit" className="w-full" disabled={busy}><QrCode size={16} /> {busy ? 'Creating…' : 'Create payment code'}</Button>
          </form>
          <div className="mt-4 rounded-2xl bg-appbg px-4 py-3 text-xs text-muted">
            Fee (demo 1.2%) is calculated server-side and shown on the code. Customers review the merchant name and total before confirming with PIN.
          </div>
          <Button variant="outline" className="mt-3 w-full" onClick={() => setStaticOpen(true)}><Printer size={16} /> View static business QR card</Button>
        </Card>

        <Card>
          <AnimatePresence mode="wait">
            {!intent ? (
              <motion.div key="empty" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex h-full flex-col items-center justify-center py-8 text-center">
                <Image src="/brand/banner-cafe.webp" alt="Customer paying at your counter with Tap&Go" width={1800} height={600} className="mb-5 aspect-[3/1] w-full rounded-2xl object-cover" />
                <p className="font-extrabold">No active code</p>
                <p className="mt-1 max-w-xs text-sm text-muted">Enter an amount and create a code — it will appear here with a live waiting/paid status.</p>
              </motion.div>
            ) : (
              <motion.div key="active" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="space-y-4">
                <div className="flex items-center justify-between">
                  <p className="font-mono text-sm font-extrabold">{intent.code}</p><StatusChip status={intent.status} />
                </div>
                <DemoQr value={intent.code} caption={`Customer enters this code (or scans it) in Tap&Go. Amount: ${formatMoney(intent.amountMinor, intent.currency)} + fee ${formatMoney(intent.feeMinor, intent.currency)}.`} />
                <div className={`flex items-start gap-2.5 rounded-2xl px-4 py-3.5 text-sm font-semibold ${intent.status === 'paid' ? 'bg-emerald-50 text-success' : intent.status === 'expired' || intent.status === 'cancelled' ? 'bg-red-50 text-error' : 'bg-orange-50 text-ink'}`} role="status">
                  {meta && <meta.icon size={19} className={meta.cls} />}<span>{meta?.text}</span>
                </div>
                {intent.status === 'pending' && (
                  <>
                    <Button variant="accent" className="w-full" onClick={simulateCustomerPay} disabled={busy}><Play size={16} /> Demo: simulate customer paying now</Button>
                    <p className="text-center text-xs text-muted">In production the customer pays from their own device after PIN confirmation; our server then flips this code to “paid”.</p>
                  </>
                )}
                {(intent.status === 'paid' || intent.status === 'expired' || intent.status === 'cancelled') && (
                  <Button variant="outline" className="w-full" onClick={() => { setIntent(null); stopPoll(); }}>Create another code</Button>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </Card>
      </div>

      <Modal open={staticOpen} onClose={() => setStaticOpen(false)} title="Static business QR card">
        <div className="overflow-hidden rounded-3xl border border-line">
          <div className="bg-logo-deep p-5 text-center text-white">
            <LogoReversed className="mx-auto h-11 w-auto" />
            <p className="font-extrabold">Café Grand Bassa</p>
            <p className="text-xs text-white/70">Sinkor, Monrovia · Scan with Tap&Go to pay</p>
          </div>
          <div className="bg-white p-5">
            <DemoQr value="TG-DEMO-CAFE-STATIC" caption="Static card: customers enter the amount after scanning. Print preview only in sandbox." />
            <p className="mt-3 text-center text-xs text-muted">Recommended: dynamic codes (left) for exact amounts and instant confirmation.</p>
          </div>
        </div>
        <Button className="mt-4 w-full" onClick={() => window.print()}><Printer size={16} /> Print this card</Button>
      </Modal>
      <Toast toast={toast} />
    </motion.div>
  );
}
