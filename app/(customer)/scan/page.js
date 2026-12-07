'use client';
import { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ScanLine, Camera, CameraOff, Lock, XCircle, Clock3, CheckCircle2, Keyboard } from 'lucide-react';
import { Button, Card, Field, inputCls, PageHeader, Modal, PinPad, Toast } from '../../../components/ui.jsx';
import { Receipt } from '../../../components/payments/Receipt.jsx';
import { apiFetch, newIdempotencyKey } from '../../../lib/utils.js';
import { formatMoney } from '../../../lib/format.js';

const DEMO_CODES = [
  { code: 'TG-DEMO-CAFE', label: 'Café Grand Bassa · L$1,850.00' },
  { code: 'TG-DEMO-MART', label: 'Paynesville FreshMart · L$768.50' },
  { code: 'TG-DEMO-PHARM', label: 'CityCare Pharmacy · $245.00' },
  { code: 'TG-DEMO-TAXI', label: 'Monrovia Taxi Co-op · L$450.00' },
];

export default function ScanPage() {
  const videoRef = useRef(null);
  const streamRef = useRef(null);
  const [camState, setCamState] = useState('idle'); // idle|denied|on
  const [code, setCode] = useState('');
  const [intent, setIntent] = useState(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [pinOpen, setPinOpen] = useState(false);
  const [pin, setPin] = useState('');
  const [simulateDelay, setSimulateDelay] = useState(false);
  const [processing, setProcessing] = useState(false);
  const [result, setResult] = useState(null);
  const [unknown, setUnknown] = useState(false);
  const [idem] = useState(() => newIdempotencyKey());
  const [toast, setToast] = useState(null);
  const say = (m, e = false) => { setToast({ message: m, error: e }); setTimeout(() => setToast(null), 3200); };

  async function startCamera() {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } });
      streamRef.current = stream;
      if (videoRef.current) videoRef.current.srcObject = stream;
      setCamState('on');
    } catch { setCamState('denied'); }
  }
  function stopCamera() { streamRef.current?.getTracks().forEach((t) => t.stop()); streamRef.current = null; setCamState('idle'); }
  useEffect(() => () => streamRef.current?.getTracks().forEach((t) => t.stop()), []);

  async function resolve(cOverride) {
    const target = (cOverride || code).trim().toUpperCase();
    if (!target) return setError('Enter or scan a payment code first.');
    setBusy(true); setError(''); setResult(null); setUnknown(false);
    try {
      const r = await apiFetch('/api/payments/resolve', { method: 'POST', body: { code: target } });
      setIntent(r.intent);
    } catch (e) { setIntent(null); setError(e.message); }
    finally { setBusy(false); }
  }

  async function authorize() {
    if (pin.length !== 4) return say('Enter your 4-digit PIN.', true);
    setBusy(true); setError('');
    try {
      const r = await apiFetch('/api/payments/authorize', {
        method: 'POST',
        body: { code: intent.code, currency: intent.currency, pin, idempotencyKey: idem, simulateDelay },
      });
      setPinOpen(false); setPin(''); setResult(r.transaction); stopCamera();
    } catch (e) {
      if (simulateDelay && /processing/i.test(e.message)) {
        setProcessing(true); setPinOpen(false);
        pollIntent();
      } else { setError(e.message); say(e.message, true); }
    } finally { setBusy(false); }
  }

  async function pollIntent() {
    // The 202 "processing" case: status is unknown until the server settles.
    for (let i = 0; i < 8; i++) {
      await new Promise((r) => setTimeout(r, 1200));
      try {
        const r = await apiFetch(`/api/payments/intents/${intent.code}`);
        if (r.intent.status === 'paid') {
          const txs = await apiFetch('/api/transactions').catch(() => null);
          const found = txs?.transactions?.find((t) => t.ref === r.intent.transactionRef) || txs?.transactions?.find((t) => t.counterparty === intent.merchantName);
          setProcessing(false);
          setResult(found || { ref: r.intent.transactionRef || r.intent.code, counterparty: intent.merchantName, detail: `${intent.branch} · QR payment`, amountMinor: -intent.amountMinor, currency: intent.currency, feeMinor: intent.feeMinor, method: 'Tap&Go QR', createdAt: new Date().toISOString() });
          return;
        }
      } catch { /* keep polling */ }
    }
    setProcessing(false); setUnknown(true);
  }

  function cancelIntent() { setIntent(null); setError(''); setPin(''); }

  return (
    <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>
      <PageHeader title="Scan to pay" subtitle="Verify the merchant and amount before you authorize. A scan alone never completes a payment — the server confirms it." />
      <div className="grid gap-4 lg:grid-cols-2">
        <Card className="!p-0 overflow-hidden">
          <div className="bg-art-dark relative aspect-[4/3] sm:aspect-video">
            {camState === 'on'
              ? <video ref={videoRef} autoPlay playsInline muted className="h-full w-full object-cover" aria-label="Camera preview" />
              : <div className="flex h-full flex-col items-center justify-center gap-3 p-6 text-center text-white">
                  <span className="scan-ring grid h-20 w-20 place-items-center rounded-full border-2 border-accent/70"><ScanLine size={34} className="text-white" /></span>
                  <p className="text-sm text-white/80">Point the camera at the merchant’s Tap&Go QR code.</p>
                  {camState === 'denied' && <p role="alert" className="inline-flex items-center gap-2 rounded-full bg-red-500/20 px-3 py-1.5 text-xs font-bold text-red-100"><CameraOff size={14} /> Camera permission denied — use the manual code instead.</p>}
                </div>}
            <div className="absolute inset-x-0 bottom-0 flex justify-center gap-2 p-4">
              {camState === 'on'
                ? <Button variant="danger" onClick={stopCamera}><XCircle size={16} /> Stop camera</Button>
                : <Button variant="accent" onClick={startCamera}><Camera size={16} /> Use camera</Button>}
            </div>
          </div>
          <form className="space-y-3 p-5" onSubmit={(e) => { e.preventDefault(); resolve(); }}>
            <Field label="Or enter the merchant payment code" htmlFor="code" hint="Codes like TG-DEMO-CAFE. In production these are signed and expire.">
              <input id="code" className={inputCls} value={code} onChange={(e) => setCode(e.target.value)} placeholder="TG-DEMO-CAFE" autoCapitalize="characters" />
            </Field>
            <Button type="submit" className="w-full" disabled={busy}><Keyboard size={16} /> {busy ? 'Checking…' : 'Look up payment'}</Button>
            <div>
              <p className="mb-2 text-xs font-bold uppercase tracking-wide text-muted">Demo merchant codes (sandbox)</p>
              <div className="flex flex-wrap gap-2">
                {DEMO_CODES.map((d) => (
                  <button key={d.code} type="button" onClick={() => { setCode(d.code); resolve(d.code); }}
                    className="rounded-full border border-line bg-appbg px-3 py-1.5 text-xs font-bold hover:border-primary/40">{d.label}</button>
                ))}
              </div>
            </div>
          </form>
        </Card>

        <div className="space-y-4">
          <AnimatePresence mode="wait">
            {error && !intent && (
              <motion.div key="err" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                <Card className="border-red-200 bg-red-50">
                  <p className="flex items-center gap-2 font-extrabold text-error"><XCircle size={19} /> Payment not started</p>
                  <p className="mt-1 text-sm text-muted">{error}</p>
                  <p className="mt-2 text-sm font-semibold">Nothing was charged. Double-check the code with the merchant and try again.</p>
                </Card>
              </motion.div>
            )}

            {intent && !result && (
              <motion.div key="review" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
                <Card>
                  <p className="text-xs font-extrabold uppercase tracking-[.18em] text-accent">Review payment — {intent.code}</p>
                  <h2 className="mt-1.5 text-xl font-extrabold">{intent.merchantName}</h2>
                  <p className="text-sm text-muted">{intent.branch} · Expires {new Date(intent.expiresAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</p>
                  <dl className="mt-4 divide-y divide-line text-sm">
                    {[['Amount', formatMoney(intent.amountMinor, intent.currency)], ['Fee', formatMoney(intent.feeMinor, intent.currency)], ['Total you’ll pay', formatMoney(intent.totalMinor, intent.currency)], ['Funding wallet', `${intent.currency} wallet`]].map(([k, v]) => (
                      <div key={k} className="flex justify-between py-2.5"><dt className="text-muted">{k}</dt><dd className="font-bold">{v}</dd></div>
                    ))}
                  </dl>
                  <label className="mt-3 flex items-start gap-2.5 rounded-2xl bg-appbg px-4 py-3 text-sm">
                    <input type="checkbox" checked={simulateDelay} onChange={(e) => setSimulateDelay(e.target.checked)} className="mt-0.5 accent-[#5526C7]" />
                    <span><strong>Simulate slow provider confirmation</strong><span className="block text-xs text-muted">Shows the “processing / unknown” state — you’ll be told not to pay twice.</span></span>
                  </label>
                  <div className="mt-4 flex gap-2">
                    <Button variant="outline" onClick={cancelIntent}>Cancel</Button>
                    <Button className="flex-1" onClick={() => setPinOpen(true)}><Lock size={16} /> Authorize with PIN</Button>
                  </div>
                </Card>
              </motion.div>
            )}

            {processing && (
              <motion.div key="proc" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                <Card className="text-center">
                  <span className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-orange-50 text-accent"><Clock3 size={28} className="animate-pulse" /></span>
                  <h2 className="mt-3 font-extrabold">Processing… not confirmed yet</h2>
                  <p className="mx-auto mt-1 max-w-sm text-sm text-muted">Waiting for the payment server to confirm. Please don’t pay again — we’ll update this screen as soon as the status is known.</p>
                </Card>
              </motion.div>
            )}

            {unknown && (
              <Card className="border-orange-200 bg-orange-50">
                <h2 className="flex items-center gap-2 font-extrabold text-accent"><Clock3 size={19} /> Status unknown</h2>
                <p className="mt-1 text-sm">We haven’t received confirmation. <strong>Check Activity before trying again</strong> — paying twice is prevented by idempotency on our side, but always verify first.</p>
                <Button variant="outline" className="mt-3" onClick={() => { setUnknown(false); resolve(intent?.code); }}>Re-check status</Button>
              </Card>
            )}

            {result && (
              <motion.div key="done" initial={{ opacity: 0, scale: .98 }} animate={{ opacity: 1, scale: 1 }}>
                <Receipt tx={result} onShareNote={() => say('Receipt ready — show it to the merchant if asked.')} />
                <p className="mt-3 flex items-center gap-2 text-sm text-muted"><CheckCircle2 size={16} className="text-success" /> Show the merchant this confirmed receipt if they ask. (Screenshots alone are never treated as payment proof.)</p>
                <Button variant="outline" className="mt-3" onClick={() => { setResult(null); setIntent(null); setCode(''); }}>Pay another merchant</Button>
              </motion.div>
            )}

            {!intent && !result && !processing && !unknown && !error && (
              <Card>
                <h2 className="font-extrabold">How merchant QR payment works</h2>
                <ol className="mt-3 list-decimal space-y-2 pl-5 text-sm text-muted">
                  <li>Scan the merchant’s code (or type it).</li>
                  <li>We resolve a signed, expiring payment intent from the server.</li>
                  <li>You review merchant, amount, fee and total — then confirm with PIN.</li>
                  <li>Only a server-confirmed result shows as paid.</li>
                </ol>
              </Card>
            )}
          </AnimatePresence>
        </div>
      </div>

      <Modal open={pinOpen} onClose={() => setPinOpen(false)} title="Authorize payment">
        <p className="text-sm text-muted">Paying <strong className="text-ink">{intent?.merchantName}</strong> · <strong className="text-ink">{intent ? formatMoney(intent.totalMinor, intent.currency) : ''}</strong>. Demo PIN: <strong className="text-ink">2580</strong>.</p>
        <div className="mt-5"><PinPad value={pin} onChange={setPin} /></div>
        {error && <p role="alert" className="mt-3 text-center text-sm font-semibold text-error">{error}</p>}
        <Button className="mt-5 w-full" disabled={busy || pin.length !== 4} onClick={authorize}><Lock size={16} /> {busy ? 'Contacting server…' : 'Pay now'}</Button>
      </Modal>
      <Toast toast={toast} />
    </motion.div>
  );
}
