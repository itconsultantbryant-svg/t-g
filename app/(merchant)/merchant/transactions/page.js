'use client';
import { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { Search, Undo2, ReceiptText } from 'lucide-react';
import { Button, Card, Field, inputCls, PageHeader, StatusChip, EmptyState, SkeletonRows, Toast } from '../../../../components/ui.jsx';
import { apiFetch, cn } from '../../../../lib/utils.js';
import { formatMoney, formatDateTime } from '../../../../lib/format.js';

export default function MerchantTransactions() {
  const [rows, setRows] = useState(null);
  const [q, setQ] = useState('');
  const [toast, setToast] = useState(null);
  const say = (m, e = false) => { setToast({ message: m, error: e }); setTimeout(() => setToast(null), 3400); };

  useEffect(() => {
    apiFetch('/api/transactions?type=merchant_payment').then((r) => setRows(r.transactions)).catch((e) => { say(e.message, true); setRows([]); });
  }, []);

  const filtered = (rows || []).filter((t) => !q || t.ref.toLowerCase().includes(q.toLowerCase()) || t.counterparty.toLowerCase().includes(q.toLowerCase()));

  async function requestRefund(t) {
    try {
      const r = await apiFetch('/api/support', { method: 'POST', body: { topic: `Refund request ${t.ref}`, message: `Merchant requests a refund review for ${t.ref} (${formatMoney(Math.abs(t.amountMinor), t.currency)}). Please verify eligibility and linked ledger entry.`, transactionRef: t.ref, category: 'merchant' } });
      say(`Refund case ${r.case.id} opened. Original payment stays on record; a refund posts as a linked event.`);
    } catch (e) { say(e.message, true); }
  }

  return (
    <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>
      <PageHeader title="Transactions" subtitle="All Tap&Go payments across your locations. Refunds are linked events — originals are never deleted." />
      <Card className="mb-4">
        <Field label="Search by reference or customer-facing name" htmlFor="q">
          <span className="relative block max-w-md"><Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted" />
            <input id="q" className={cn(inputCls, 'pl-10')} value={q} onChange={(e) => setQ(e.target.value)} placeholder="TXN-2026-…" /></span>
        </Field>
      </Card>
      {!rows ? <SkeletonRows n={4} /> : filtered.length === 0 ? (
        <Card><EmptyState icon={ReceiptText} title="No matching payments" text="Try another reference, or accept a payment to see it land here once confirmed." action={<Button onClick={() => location.href = '/merchant/accept'}>Accept a payment</Button>} /></Card>
      ) : (
        <Card className="!p-0 overflow-hidden">
          <ul className="divide-y divide-line">
            {filtered.map((t) => (
              <li key={t.id} className="flex flex-wrap items-center gap-3 px-5 py-4">
                <span className="min-w-0 flex-1">
                  <span className="block text-sm font-extrabold">{formatMoney(Math.abs(t.amountMinor), t.currency)}</span>
                  <span className="block truncate text-xs text-muted">{t.ref} · {formatDateTime(t.createdAt)} · {t.method}</span>
                </span>
                <span className="text-xs text-muted">Fee {formatMoney(t.feeMinor, t.currency)}</span>
                <StatusChip status={t.status} />
                {t.status === 'confirmed' && <Button variant="outline" className="!px-3 !py-1.5 !text-xs" onClick={() => requestRefund(t)}><Undo2 size={14} /> Request refund</Button>}
              </li>
            ))}
          </ul>
        </Card>
      )}
      <Toast toast={toast} />
    </motion.div>
  );
}
