'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { motion } from 'motion/react';
import { QrCode, Scale, ReceiptText, Clock3, CheckCircle2, XCircle } from 'lucide-react';
import { Button, Card, PageHeader, StatusChip, SkeletonRows, Toast } from '../../../components/ui.jsx';
import { apiFetch } from '../../../lib/utils.js';
import { formatMoney, formatDateTime } from '../../../lib/format.js';

export default function MerchantOverview() {
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const [toast, setToast] = useState(null);
  useEffect(() => {
    const load = () => apiFetch('/api/merchant/overview').then(setData).catch((e) => setError(e.message));
    load();
    const t = setInterval(() => { if (!document.hidden) load(); }, 8000); // live sales/codes
    return () => clearInterval(t);
  }, []);
  const say = (m, e = false) => { setToast({ message: m, error: e }); setTimeout(() => setToast(null), 3200); };

  return (
    <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>
      <PageHeader title="Merchant overview" subtitle="Café Grand Bassa · Sinkor, Monrovia — today’s sales and payment health (sandbox)."
        action={<Button variant="accent" onClick={() => location.href = '/merchant/accept'}><QrCode size={16} /> Accept payment</Button>} />
      {error && <div role="alert" className="mb-4 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-semibold text-error">{error}</div>}
      {!data && !error ? <SkeletonRows n={4} /> : data && (
        <>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[
              { label: 'Payments today', value: String(data.todayCount), icon: ReceiptText },
              ...Object.entries(data.byCurrency || {}).map(([cur, v]) => ({ label: `Gross received · ${cur}`, value: formatMoney(v.grossMinor, cur), icon: CheckCircle2 })),
              { label: 'Open payment codes', value: String((data.intents || []).filter((i) => i.status === 'pending').length), icon: Clock3 },
              { label: 'Next settlement', value: 'In 2 days', icon: Scale },
            ].slice(0, 4).map((s) => (
              <Card key={s.label}>
                <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-wide text-muted"><s.icon size={15} className="text-primary" /> {s.label}</p>
                <p className="mt-2 text-2xl font-extrabold">{s.value}</p>
              </Card>
            ))}
          </div>

          <div className="mt-4 grid gap-4 lg:grid-cols-5">
            <Card className="lg:col-span-3">
              <h2 className="font-extrabold">Recent activity</h2>
              <ul className="mt-3 divide-y divide-line">
                {(data.recent || []).slice(0, 6).map((t) => (
                  <li key={t.id} className="flex items-center gap-3 py-3">
                    {t.status === 'confirmed' ? <CheckCircle2 size={18} className="text-success" /> : t.status === 'failed' ? <XCircle size={18} className="text-error" /> : <Clock3 size={18} className="text-accent" />}
                    <span className="min-w-0 flex-1"><span className="block truncate text-sm font-bold">{t.counterparty}</span><span className="block text-xs text-muted">{formatDateTime(t.createdAt)} · {t.ref}</span></span>
                    <span className="text-sm font-extrabold">{formatMoney(t.amountMinor, t.currency)}</span>
                    <StatusChip status={t.status} />
                  </li>
                ))}
              </ul>
              <Link href="/merchant/transactions" className="text-sm font-bold text-primary">View all transactions</Link>
            </Card>
            <div className="space-y-4 lg:col-span-2">
              <div className="overflow-hidden rounded-3xl shadow-card">
                <Image src="/brand/banner-everyday.webp" alt="Tap&Go merchant payments" width={1800} height={600} className="aspect-[3/1] w-full object-cover" />
              </div>
              <Card>
                <h2 className="font-extrabold">Service notices</h2>
                <ul className="mt-2.5 space-y-2 text-sm text-muted">
                  <li className="rounded-2xl bg-appbg px-3.5 py-2.5"><strong className="text-ink">Sandbox mode.</strong> No real funds move. Payment confirmations come from the Tap&Go server.</li>
                  <li className="rounded-2xl bg-appbg px-3.5 py-2.5"><strong className="text-ink">Fee schedule (demo):</strong> 1.2% per merchant payment, shown on every code.</li>
                </ul>
                <Button variant="outline" className="mt-3" onClick={() => say('Settlement report is under Settlements in the sidebar.')}>Go to settlements</Button>
              </Card>
            </div>
          </div>

          <Card className="mt-4">
            <h2 className="font-extrabold">Live payment codes</h2>
            <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {(data.intents || []).map((i) => (
                <div key={i.code} className="rounded-2xl border border-line bg-appbg px-4 py-3.5">
                  <div className="flex items-center justify-between"><p className="font-mono text-sm font-bold">{i.code}</p><StatusChip status={i.status} /></div>
                  <p className="mt-1 text-sm text-muted">{formatMoney(i.amountMinor, i.currency)} · {i.merchantName}</p>
                  <p className="text-xs text-muted">Expires {new Date(i.expiresAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</p>
                </div>
              ))}
            </div>
          </Card>
        </>
      )}
      <Toast toast={toast} />
    </motion.div>
  );
}
