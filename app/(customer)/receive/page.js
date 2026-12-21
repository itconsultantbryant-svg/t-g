'use client';
import { useEffect, useRef, useState } from 'react';
import { motion } from 'motion/react';
import { Copy, Check, Nfc, QrCode, CheckCircle2, Clock3 } from 'lucide-react';
import { Button, Card, Field, inputCls, PageHeader, Toast, StatusChip } from '../../../components/ui.jsx';
import { DemoQr } from '../../../components/Qr.jsx';
import { apiFetch, cn } from '../../../lib/utils.js';
import { formatMoney, parseAmountToMinor } from '../../../lib/format.js';

export default function ReceivePage() {
  const [toast, setToast] = useState(null);
  const [copied, setCopied] = useState(false);
  const [handle, setHandle] = useState('you');
  useEffect(() => { apiFetch('/api/wallet').then((r) => { if (r.user?.handle) setHandle(r.user.handle); }).catch(() => {}); }, []);
  const say = (m, e = false) => { setToast({ message: m, error: e }); setTimeout(() => setToast(null), 3400); };

  // Tap session (device-to-device)
  const [tap, setTap] = useState(null);
  const [tapAmount, setTapAmount] = useState('');
  const [tapCurrency, setTapCurrency] = useState('LRD');
  const [tapBusy, setTapBusy] = useState(false);
  const [nfcBusy, setNfcBusy] = useState(false);
  const pollRef = useRef(null);

  function stopPoll() { if (pollRef.current) clearInterval(pollRef.current); pollRef.current = null; }
  useEffect(() => () => stopPoll(), []);

  async function pollSession(id) {
    stopPoll();
    pollRef.current = setInterval(async () => {
      try {
        const r = await apiFetch(`/api/tap/sessions/${id}`);
        setTap(r.session);
        if (['paid', 'expired', 'cancelled'].includes(r.session.status)) stopPoll();
      } catch {}
    }, 2000);
  }

  async function createTap() {
    setTapBusy(true);
    try {
      const minor = tapAmount ? parseAmountToMinor(tapAmount, tapCurrency) : undefined;
      if (tapAmount && !minor) return say('Enter a valid amount or leave it blank.', true);
      const r = await apiFetch('/api/tap/sessions', { method: 'POST', body: { amountMinor: minor, currency: tapCurrency } });
      setTap(r.session);
      pollSession(r.session.id);
      say('Tap code ready — show it to the sender.');
    } catch (e) { say(e.message, true); } finally { setTapBusy(false); }
  }

  async function writeNfc() {
    if (!tap) return;
    if (!('NDEFReader' in window)) return say('NFC tap isn’t supported on this device/browser — use the code or QR.', true);
    setNfcBusy(true);
    try {
      const reader = new window.NDEFReader();
      await reader.write(`TAPGO:${tap.code}`);
      say('Tap code written — touch phones together.');
    } catch { say('NFC write failed — use the code or QR instead.', true); }
    finally { setNfcBusy(false); }
  }

  const stateMeta = tap ? {
    waiting: { icon: Clock3, cls: 'text-accent', text: 'Waiting for sender to confirm with their PIN…' },
    paid: { icon: CheckCircle2, cls: 'text-success', text: `Received${tap.sender ? ` from ${tap.sender.name}` : ''} — credited instantly.` },
    expired: { icon: Clock3, cls: 'text-error', text: 'Code expired. Create a new tap code.' },
    cancelled: { icon: Clock3, cls: 'text-error', text: 'Cancelled.' },
  }[tap.status] || {} : null;

  return (
    <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>
      <PageHeader title="Receive money" />
      <div className="grid max-w-4xl gap-4 lg:grid-cols-2">
        {/* Device tap */}
        <Card>
          <h2 className="flex items-center gap-2 font-extrabold"><Nfc size={19} className="text-primary" /> Tap to receive</h2>
          <p className="mt-1 text-sm text-muted">Show this code, then tap phones together (NFC) or let the sender type/scan it. Money lands only after they enter their PIN.</p>

          {!tap || tap.status === 'expired' || tap.status === 'cancelled' ? (
            <form className="mt-4 space-y-3" onSubmit={(e) => { e.preventDefault(); createTap(); }}>
              <div className="grid grid-cols-2 gap-3">
                <Field label="Amount (optional)" htmlFor="tap-amt" hint="Leave blank — sender enters it.">
                  <input id="tap-amt" className={inputCls} value={tapAmount} onChange={(e) => setTapAmount(e.target.value)} inputMode="decimal" placeholder="Any amount" />
                </Field>
                <Field label="Currency" htmlFor="tap-cur">
                  <select id="tap-cur" className={inputCls} value={tapCurrency} onChange={(e) => setTapCurrency(e.target.value)}><option>LRD</option><option>USD</option></select>
                </Field>
              </div>
              <Button type="submit" variant="accent" className="w-full" disabled={tapBusy}><Nfc size={16} /> {tapBusy ? 'Creating…' : 'Create tap code'}</Button>
            </form>
          ) : (
            <div className="mt-4 space-y-4">
              <div className="text-center">
                <p className="font-mono text-5xl font-extrabold tracking-[.25em] text-ink">{tap.code}</p>
                <p className="mt-1 text-xs text-muted">Expires {new Date(tap.expiresAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} · {tap.currency}
                  {tap.amountMinor ? ` · ${formatMoney(tap.amountMinor, tap.currency)} requested` : ' · sender sets amount'}</p>
              </div>
              <DemoQr value={`TAPGO:${tap.code}`} size={170} caption="Sender scans this or taps phones (NFC)." />
              <div className={cn('flex items-start gap-2.5 rounded-2xl px-4 py-3 text-sm font-semibold', tap.status === 'paid' ? 'bg-emerald-50 text-success' : tap.status === 'expired' ? 'bg-red-50 text-error' : 'bg-orange-50 text-ink')} role="status">
                {stateMeta && <stateMeta.icon size={19} className={stateMeta.cls} />}<span>{stateMeta?.text}</span>
              </div>
              <div className="flex gap-2">
                <StatusChip status={tap.status} />
                {tap.status === 'waiting' && (
                  <Button variant="outline" className="ml-auto !py-1.5" disabled={nfcBusy} onClick={writeNfc}><Nfc size={15} /> {nfcBusy ? 'Writing…' : 'Tap phones (NFC)'}</Button>
                )}
              </div>
              {tap.status === 'paid' && (
                <Button className="w-full" onClick={() => { setTap(null); stopPoll(); }}>Receive another</Button>
              )}
            </div>
          )}
        </Card>

        {/* Handle / link */}
        <div className="space-y-4">
          <Card className="text-center">
            <DemoQr value={`https://tapgo.demo/pay/${handle}`} caption={`Your Tap&Go handle @${handle}.`} />
          </Card>
          <Card>
            <h2 className="flex items-center gap-2 font-extrabold"><QrCode size={18} className="text-primary" /> Payment link</h2>
            <div className="mt-3 flex items-center gap-2 rounded-2xl bg-appbg px-4 py-3">
              <code className="flex-1 truncate text-sm font-semibold">tapgo.demo/pay/{handle}</code>
              <button onClick={async () => { try { await navigator.clipboard.writeText(`https://tapgo.demo/pay/${handle}`); setCopied(true); setTimeout(() => setCopied(false), 1600); } catch { say('Copy failed.', true); } }}
                aria-label="Copy payment link" className="grid h-9 w-9 place-items-center rounded-full hover:bg-line">
                {copied ? <Check size={16} className="text-success" /> : <Copy size={16} />}
              </button>
            </div>
            <p className="mt-2.5 text-sm text-muted">1. Share QR/link · 2. Sender enters amount + PIN · 3. Credit appears instantly.</p>
          </Card>
        </div>
      </div>
      <Toast toast={toast} />
    </motion.div>
  );
}
