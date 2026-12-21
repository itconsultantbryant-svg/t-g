'use client';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { motion } from 'motion/react';
import { Search, Download, LifeBuoy, ReceiptText } from 'lucide-react';
import { Button, Card, Field, inputCls, PageHeader, StatusChip, Modal, EmptyState, SkeletonRows, Toast } from '../../../components/ui.jsx';
import { Receipt } from '../../../components/payments/Receipt.jsx';
import { apiFetch, cn } from '../../../lib/utils.js';
import { formatMoney, formatDateTime } from '../../../lib/format.js';

export default function ActivityPage() {
  const [rows, setRows] = useState(null);
  const [q, setQ] = useState('');
  const [status, setStatus] = useState('all');
  const [currency, setCurrency] = useState('all');
  const [type, setType] = useState('all');
  const [selected, setSelected] = useState(null);
  const [toast, setToast] = useState(null);
  const say = (m, e = false) => { setToast({ message: m, error: e }); setTimeout(() => setToast(null), 3400); };

  const loadRows = useCallback(async () => {
    try {
      const params = new URLSearchParams({ q, status, currency, type });
      const r = await apiFetch(`/api/transactions?${params}`);
      setRows(r.transactions);
    } catch (e) { say(e.message, true); setRows([]); }
  }, [q, status, currency, type]);

  useEffect(() => {
    const t = setTimeout(loadRows, 180);
    return () => clearTimeout(t);
  }, [loadRows]);

  useEffect(() => {
    const t = setInterval(() => { if (!document.hidden) loadRows(); }, 8000); // live activity
    return () => clearInterval(t);
  }, [loadRows]);

  const summary = useMemo(() => ({
    inMinor: (rows || []).filter((r) => r.amountMinor > 0).reduce((s, r) => s + r.amountMinor, 0),
    outMinor: (rows || []).filter((r) => r.amountMinor < 0).reduce((s, r) => s + Math.abs(r.amountMinor), 0),
  }), [rows]);

  function exportCsv() {
    const head = 'ref,date,counterparty,detail,type,status,amountMinor,currency,feeMinor,method\n';
    const body = (rows || []).map((t) => [t.ref, t.createdAt, `"${t.counterparty.replace(/"/g, '""')}"`, `"${t.detail.replace(/"/g, '""')}"`, t.type, t.status, t.amountMinor, t.currency, t.feeMinor, t.method].join(',')).join('\n');
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([head + body], { type: 'text/csv' }));
    a.download = 'tapgo-activity-demo.csv'; a.click(); URL.revokeObjectURL(a.href);
    say('CSV exported (your demo activity only).');
  }

  async function dispute() {
    if (!selected) return;
    try {
      const r = await apiFetch('/api/support', { method: 'POST', body: { topic: `Problem with ${selected.ref}`, message: `I need help with this transaction: ${selected.ref} (${formatMoney(selected.amountMinor, selected.currency)} to ${selected.counterparty}).`, transactionRef: selected.ref, category: 'transaction' } });
      say(`Support case ${r.case.id} created. We’ll follow up in Help centre.`);
      setSelected(null);
    } catch (e) { say(e.message, true); }
  }

  return (
    <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>
      <PageHeader title="Activity" subtitle="Every payment, transfer and funding event — with authoritative status from the server."
        action={<Button variant="outline" onClick={exportCsv} disabled={!rows?.length}><Download size={16} /> Export CSV</Button>} />

      <Card className="mb-4">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <Field label="Search" htmlFor="q">
            <span className="relative block"><Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted" />
              <input id="q" className={cn(inputCls, 'pl-10')} value={q} onChange={(e) => setQ(e.target.value)} placeholder="Merchant, person or reference" /></span>
          </Field>
          <Field label="Status" htmlFor="st"><select id="st" className={inputCls} value={status} onChange={(e) => setStatus(e.target.value)}><option value="all">All statuses</option><option>confirmed</option><option>pending</option><option>failed</option></select></Field>
          <Field label="Currency" htmlFor="cu"><select id="cu" className={inputCls} value={currency} onChange={(e) => setCurrency(e.target.value)}><option value="all">All currencies</option><option>LRD</option><option>USD</option></select></Field>
          <Field label="Type" htmlFor="ty">
            <select id="ty" className={inputCls} value={type} onChange={(e) => setType(e.target.value)}>
              <option value="all">All types</option><option value="merchant_payment">Merchant payment</option><option value="transfer_in">Received</option><option value="transfer_out">Sent</option><option value="funding">Funding</option><option value="withdrawal">Withdrawals</option>
            </select>
          </Field>
        </div>
        {rows && <p className="mt-3 text-sm text-muted">{rows.length} result(s) · In: <strong className="text-success">{formatMoney(summary.inMinor, 'LRD')}</strong> (LRD) · Out: <strong className="text-ink">{formatMoney(summary.outMinor, 'LRD')}</strong> (LRD) — mixed-currency totals are never combined in the ledger.</p>}
      </Card>

      {!rows ? <SkeletonRows n={5} /> : rows.length === 0 ? (
        <Card><EmptyState icon={ReceiptText} title="No matching transactions" text="Try a different search or filter. New payments will appear here once confirmed." /></Card>
      ) : (
        <Card className="!p-0 overflow-hidden">
          <ul className="divide-y divide-line">
            {rows.map((t) => (
              <li key={t.id}>
                <button onClick={() => setSelected(t)} className="flex w-full items-center gap-3 px-5 py-4 text-left transition hover:bg-appbg" aria-label={`Details for ${t.ref}`}>
                  <span className={cn('grid h-10 w-10 shrink-0 place-items-center rounded-full text-sm font-extrabold', t.amountMinor >= 0 ? 'bg-emerald-50 text-success' : 'bg-primary/5 text-primary')}>{t.counterparty?.[0]}</span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-bold">{t.counterparty}</span>
                    <span className="block truncate text-xs text-muted">{t.detail} · {formatDateTime(t.createdAt)} · {t.ref}</span>
                  </span>
                  <span className="text-right">
                    <span className={cn('block text-sm font-extrabold', t.amountMinor >= 0 && 'text-success')}>{t.amountMinor >= 0 ? '+' : ''}{formatMoney(t.amountMinor, t.currency)}</span>
                    <StatusChip status={t.status} />
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </Card>
      )}

      <Modal open={!!selected} onClose={() => setSelected(null)} title="Transaction details">
        {selected && (
          <div className="space-y-4">
            <Receipt tx={selected} onShareNote={() => say('Receipt ready to share.')} />
            <Button variant="outline" className="w-full" onClick={dispute}><LifeBuoy size={16} /> Report a problem with this payment</Button>
          </div>
        )}
      </Modal>
      <Toast toast={toast} />
    </motion.div>
  );
}
