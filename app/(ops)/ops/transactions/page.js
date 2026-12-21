'use client';
import { useCallback, useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { Search, Undo2 } from 'lucide-react';
import { Button, Card, Field, inputCls, PageHeader, StatusChip, SkeletonRows, Toast, EmptyState } from '../../../../components/ui.jsx';
import { apiFetch, cn } from '../../../../lib/utils.js';
import { formatMoney, formatDateTime } from '../../../../lib/format.js';

export default function OpsTransactions() {
  const [rows, setRows] = useState(null);
  const [q, setQ] = useState('');
  const [status, setStatus] = useState('all');
  const [toast, setToast] = useState(null);
  const say = (m, e = false) => { setToast({ message: m, error: e }); setTimeout(() => setToast(null), 3200); };

  const loadRows = useCallback(async () => {
    try { const r = await apiFetch(`/api/transactions?q=${encodeURIComponent(q)}&status=${status}`); setRows(r.transactions); }
    catch (e) { say(e.message, true); setRows([]); }
  }, [q, status]);
  useEffect(() => {
    const t = setTimeout(loadRows, 180);
    return () => clearTimeout(t);
  }, [loadRows]);
  useEffect(() => {
    const t = setInterval(() => { if (!document.hidden) loadRows(); }, 8000);
    return () => clearInterval(t);
  }, [loadRows]);

  async function refund(t) {
    if (!confirm(`Refund ${t.ref} (${formatMoney(Math.abs(t.amountMinor) + (t.feeMinor || 0), t.currency)}) by compensating ledger entries?`)) return;
    try {
      const r = await apiFetch('/api/ops/actions', { method: 'POST', body: { action: 'payment.refund', targetType: 'transaction', targetId: t.ref, reason: 'Ops refund from transaction lookup' } });
      say(`Refunded — new entry ${r.transaction.ref}. Original kept for audit.`);
      const fresh = await apiFetch(`/api/transactions?q=${encodeURIComponent(q)}&status=${status}`);
      setRows(fresh.transactions);
    } catch (e) { say(e.message, true); }
  }

  return (
    <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>
      <PageHeader title="Transaction lookup" />
      <Card className="mb-4">
        <div className="grid gap-3 sm:grid-cols-2">
          <Field label="Search" htmlFor="q">
            <span className="relative block"><Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted" />
              <input id="q" className={cn(inputCls, 'pl-10')} value={q} onChange={(e) => setQ(e.target.value)} placeholder="TXN-2026-… or merchant name" /></span>
          </Field>
          <Field label="Status" htmlFor="st"><select id="st" className={inputCls} value={status} onChange={(e) => setStatus(e.target.value)}><option value="all">All</option><option>confirmed</option><option>pending</option><option>failed</option></select></Field>
        </div>
      </Card>
      {!rows ? <SkeletonRows n={4} /> : rows.length === 0 ? (
        <Card><EmptyState icon={Search} title="No transactions match" text="Check the reference, or widen the filters." /></Card>
      ) : (
        <Card className="!p-0 overflow-hidden"><ul className="divide-y divide-line">
          {rows.map((t) => (
            <li key={t.id} className="flex flex-wrap items-center gap-3 px-5 py-4">
              <span className="min-w-0 flex-1">
                <span className="block text-sm font-extrabold">{t.counterparty} <span className="ml-1 font-mono text-xs font-semibold text-muted">{t.ref}</span></span>
                <span className="block text-xs text-muted">{t.detail} · {t.method} · {formatDateTime(t.createdAt)}</span>
              </span>
              <span className="text-right"><span className="block text-sm font-extrabold">{formatMoney(t.amountMinor, t.currency)}</span><span className="block text-xs text-muted">Fee {formatMoney(t.feeMinor, t.currency)}</span></span>
              <StatusChip status={t.status} />
              {t.type === 'merchant_payment' && t.status === 'confirmed' && (
                <Button variant="outline" className="!py-1.5 !text-xs" onClick={() => refund(t)}><Undo2 size={14} /> Refund</Button>
              )}
            </li>
          ))}
        </ul></Card>
      )}
      <Toast toast={toast} />
    </motion.div>
  );
}
