'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { motion } from 'motion/react';
import { Activity, Clock3, LifeBuoy, ShieldAlert, Users, Store, CheckCircle2 } from 'lucide-react';
import { Card, PageHeader, StatusChip, SkeletonRows, Toast, Button } from '../../../components/ui.jsx';
import { apiFetch } from '../../../lib/utils.js';
import { formatMoney, formatDateTime } from '../../../lib/format.js';

export default function OpsOverview() {
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const [toast, setToast] = useState(null);
  useEffect(() => {
    const load = () => apiFetch('/api/ops/overview').then(setData).catch((e) => setError(e.message));
    load();
    const t = setInterval(() => { if (!document.hidden) load(); }, 10000);
    return () => clearInterval(t);
  }, []);
  const say = (m, e = false) => { setToast({ message: m, error: e }); setTimeout(() => setToast(null), 3200); };

  return (
    <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>
      <PageHeader title="Operations dashboard" subtitle="Staff-only (sandbox role). Every privileged action is written to the audit log on the server." />
      {error && <div role="alert" className="mb-4 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-semibold text-error">{error}</div>}
      {!data && !error ? <SkeletonRows n={4} /> : data && (
        <>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[
              { icon: Activity, label: 'Txn volume (LRD, demo)', value: formatMoney(data.stats.volumeMinorLRD, 'LRD') },
              { icon: CheckCircle2, label: 'Success rate', value: data.stats.successRate },
              { icon: Clock3, label: 'Pending transactions', value: String(data.stats.pending) },
              { icon: LifeBuoy, label: 'Open support cases', value: String(data.stats.openCases) },
              { icon: ShieldAlert, label: 'Risk items awaiting review', value: String(data.stats.riskOpen) },
              { icon: Users, label: 'demo customers', value: data.stats.customers.toLocaleString() },
              { icon: Store, label: 'Merchants (demo)', value: String(data.stats.merchants) },
              { icon: Activity, label: 'Transactions total', value: String(data.stats.transactions) },
            ].map((s) => (
              <Card key={s.label}>
                <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-wide text-muted"><s.icon size={15} className="text-primary" /> {s.label}</p>
                <p className="mt-2 text-xl font-extrabold">{s.value}</p>
              </Card>
            ))}
          </div>

          <div className="mt-4 grid gap-4 lg:grid-cols-2">
            <div className="overflow-hidden rounded-3xl shadow-card">
              <img src="/brand/banner-everyday.webp" alt="Tap&Go operations illustration — card, phone and payment icons" className="aspect-[3/1] w-full object-cover" />
            </div>
            <Card>
              <h2 className="font-extrabold">Provider & integration health</h2>
              <ul className="mt-3 space-y-2.5">
                {data.providers.map((p) => (
                  <li key={p.name} className="flex items-center justify-between rounded-2xl bg-appbg px-4 py-3 text-sm">
                    <span className="font-bold">{p.name}</span><StatusChip status={p.status.includes('Operational') ? 'Active' : 'Pending review'} />
                    <span className="text-xs text-muted">{p.status}</span>
                  </li>
                ))}
              </ul>
              <p className="mt-3 text-xs text-muted">Secrets are never shown in this UI. Live rails stay behind feature flags until partner approvals land.</p>
            </Card>
            <Card>
              <h2 className="font-extrabold">Queues needing attention</h2>
              <div className="mt-3 grid gap-2">
                <Link href="/ops/risk" className="flex items-center justify-between rounded-2xl bg-orange-50 px-4 py-3 text-sm font-bold">Risk reviews <span>{data.stats.riskOpen} →</span></Link>
                <Link href="/ops/support" className="flex items-center justify-between rounded-2xl bg-appbg px-4 py-3 text-sm font-bold">Support tickets <span>{data.stats.openCases} →</span></Link>
                <Link href="/ops/merchants" className="flex items-center justify-between rounded-2xl bg-appbg px-4 py-3 text-sm font-bold">Merchant onboarding <span>Review →</span></Link>
              </div>
              <Button variant="outline" className="mt-4" onClick={() => say('Incident notice posted (demo): all systems nominal in sandbox.')}>Post status notice (demo)</Button>
            </Card>
          </div>

          <Card className="mt-4 !p-0 overflow-hidden">
            <h2 className="px-5 pt-5 font-extrabold">Latest transactions</h2>
            <ul className="divide-y divide-line px-5 py-2">
              {data.recent.slice(0, 6).map((t) => (
                <li key={t.id} className="flex items-center gap-3 py-3 text-sm">
                  <span className="min-w-0 flex-1"><span className="block truncate font-bold">{t.counterparty}</span><span className="block text-xs text-muted">{t.ref} · {formatDateTime(t.createdAt)}</span></span>
                  <span className="font-extrabold">{formatMoney(t.amountMinor, t.currency)}</span><StatusChip status={t.status} />
                </li>
              ))}
            </ul>
          </Card>
        </>
      )}
      <Toast toast={toast} />
    </motion.div>
  );
}
