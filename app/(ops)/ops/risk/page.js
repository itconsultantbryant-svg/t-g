'use client';
import { useCallback, useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { ShieldAlert } from 'lucide-react';
import { Button, Card, Field, inputCls, PageHeader, StatusChip, SkeletonRows, Toast } from '../../../../components/ui.jsx';
import { apiFetch } from '../../../../lib/utils.js';
import { formatMoney } from '../../../../lib/format.js';

export default function OpsRisk() {
  const [rows, setRows] = useState(null);
  const [notes, setNotes] = useState({});
  const [toast, setToast] = useState(null);
  const say = (m, e = false) => { setToast({ message: m, error: e }); setTimeout(() => setToast(null), 3400); };
  const load = useCallback(async () => { try { const r = await apiFetch('/api/ops/actions'); setRows(r.riskQueue); } catch (e) { say(e.message, true); } }, []);
  useEffect(() => { load(); const t = setInterval(() => { if (!document.hidden) load(); }, 8000); return () => clearInterval(t); }, [load]);

  async function decide(r, decision) {
    try {
      await apiFetch('/api/ops/actions', { method: 'POST', body: { action: 'risk.decide', targetType: 'risk_case', targetId: r.id, decision, reason: notes[r.id] || 'Reviewed in sandbox console' } });
      say(`${r.id} → ${decision}. Reviewer attribution recorded in audit log.`);
      load();
    } catch (e) { say(e.message, true); }
  }

  return (
    <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>
      <PageHeader title="Risk review queue" subtitle="Flagged activity with evidence and reviewer attribution. Decisions are audit-logged with before/after context." />
      {!rows ? <SkeletonRows n={3} /> : rows.length === 0 ? <Card>No items in queue.</Card> : (
        <div className="space-y-4">
          {rows.map((r) => (
            <Card key={r.id}>
              <div className="flex flex-wrap items-center gap-2">
                <p className="flex items-center gap-2 font-extrabold"><ShieldAlert size={18} className="text-error" /> {r.id} · {r.subject}</p>
                <span className="ml-auto flex gap-2"><StatusChip status={r.severity === 'High' ? 'failed' : 'pending'} /><StatusChip status={r.status} /></span>
              </div>
              <p className="mt-1.5 text-sm text-muted">Amount at risk: <strong className="text-ink">{formatMoney(r.amountMinor, r.currency)}</strong> · Severity: {r.severity}</p>
              <Field label="Reviewer note" htmlFor={`n-${r.id}`}><input id={`n-${r.id}`} className={inputCls} value={notes[r.id] || ''} onChange={(e) => setNotes({ ...notes, [r.id]: e.target.value })} placeholder="Evidence reviewed, customer contacted…" /></Field>
              <div className="mt-3 flex flex-wrap gap-2">
                <Button className="!py-2" onClick={() => decide(r, 'Cleared')}>Clear</Button>
                <Button variant="accent" className="!py-2" onClick={() => decide(r, 'Escalated')}>Escalate</Button>
                <Button variant="outline" className="!py-2" onClick={() => decide(r, 'Awaiting review')}>Keep pending</Button>
              </div>
            </Card>
          ))}
        </div>
      )}
      <Toast toast={toast} />
    </motion.div>
  );
}
