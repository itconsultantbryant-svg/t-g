'use client';
import { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import Image from 'next/image';
import { Snowflake, Sun, ShieldAlert, BellRing, Nfc, Lock, CreditCard } from 'lucide-react';
import { Button, Card, PageHeader, StatusChip, Toast, SkeletonRows, EmptyState } from '../../../components/ui.jsx';
import { apiFetch } from '../../../lib/utils.js';
import { formatMoney } from '../../../lib/format.js';

export default function CardsPage() {
  const [cards, setCards] = useState(null);
  const [busy, setBusy] = useState(false);
  const [toast, setToast] = useState(null);
  const say = (m, e = false) => { setToast({ message: m, error: e }); setTimeout(() => setToast(null), 3400); };

  useEffect(() => { apiFetch('/api/cards').then((r) => setCards(r.cards)).catch((e) => say(e.message, true)); }, []);
  const card = cards?.[0];

  async function toggleFreeze() {
    setBusy(true);
    try {
      const r = await apiFetch('/api/cards/freeze', { method: 'POST', body: { frozen: !card.frozen } });
      setCards([r.card]); say(r.card.frozen ? 'Card frozen. Payments are blocked immediately.' : 'Card unfrozen and active again.');
    } catch (e) { say(e.message, true); } finally { setBusy(false); }
  }
  async function reportLost() {
    try {
      const r = await apiFetch('/api/support', { method: 'POST', body: { topic: 'Lost/stolen card replacement', message: 'Please freeze my Tap&Go card ending 4291 and issue a replacement. I did not authorise recent use.', category: 'card' } });
      say(`Case ${r.case.id} created — card team notified.`);
    } catch (e) { say(e.message, true); }
  }

  return (
    <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>
      <PageHeader title="My cards" subtitle="Tap&Go-branded card linked to your wallet. Numbers are tokenised by the processor — we never store full card numbers or CVV." />
      {cards === null ? <SkeletonRows n={2} /> : !card ? (
        <Card><EmptyState icon={CreditCard} title="No card yet" text="Tap&Go cards open after issuer certification. Your wallet works today — scan, send and receive right away." /></Card>
      ) : (
        <div className="grid gap-4 lg:grid-cols-2">
          <div>
            <div className="relative overflow-hidden rounded-[1.75rem] shadow-pop">
              <Image src="/brand/banner-card.webp" alt="Tap&Go contactless card design" width={1800} height={600} className="aspect-[2/1] w-full object-cover object-[72%_center]" />
              <div className="absolute inset-0 bg-gradient-to-t from-deep/75 via-transparent to-transparent" />
              <div className="absolute inset-x-0 bottom-0 flex items-end justify-between p-6 text-white">
                <div>
                  <p className="font-mono text-lg tracking-widest">{card.maskedNumber}</p>
                  <p className="mt-1 text-xs text-white/75">HAWA KROMAH · {card.brand}</p>
                </div>
                <StatusChip status={card.status} />
              </div>
            </div>
            <Card className="mt-4">
              <h2 className="flex items-center gap-2 font-extrabold"><Nfc size={18} className="text-accent" /> Tap-to-pay (contactless)</h2>
              <p className="mt-1.5 text-sm text-muted">{card.tapNote} The card art is shown for preview in the sandbox.</p>
            </Card>
          </div>

          <div className="space-y-4">
            <Card>
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h2 className="font-extrabold">Card controls</h2>
                  <p className="mt-1 text-sm text-muted">Daily limit: <strong className="text-ink">{formatMoney(card.limitMinor, card.currency)}</strong> · Currency: {card.currency}</p>
                </div>
                <StatusChip status={card.status} />
              </div>
              <div className="mt-4 grid gap-2 sm:grid-cols-2">
                <Button variant={card.frozen ? 'primary' : 'danger'} onClick={toggleFreeze} disabled={busy}>
                  {card.frozen ? <Sun size={16} /> : <Snowflake size={16} />} {card.frozen ? 'Unfreeze card' : 'Freeze card'}
                </Button>
                <Button variant="outline" onClick={reportLost}><ShieldAlert size={16} /> Lost or stolen?</Button>
                <Button variant="outline" onClick={() => say('Spend notifications are on for this demo card.')}><BellRing size={16} /> Alerts: On</Button>
                <Button variant="outline" onClick={() => say('Replacement ordering opens once the card processor is live (feature-flagged).', true)}><Lock size={16} /> Replace card</Button>
              </div>
              <p className="mt-3 text-xs text-muted">Freezing is applied server-side and audit-logged. Lost/stolen reports create a priority support case.</p>
            </Card>
            <Card>
              <h2 className="font-extrabold">How Tap&Go cards will work</h2>
              <ul className="mt-2.5 list-disc space-y-1.5 pl-5 text-sm text-muted">
                <li>Order a physical or digital card once issuing partner is approved.</li>
                <li>Activate in-app, set limits, toggle freeze instantly.</li>
                <li>Contactless tap enabled only with certified terminals — never claimed early.</li>
              </ul>
            </Card>
          </div>
        </div>
      )}
      <Toast toast={toast} />
    </motion.div>
  );
}
