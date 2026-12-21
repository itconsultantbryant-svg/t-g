'use client';
import { useCallback, useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { LifeBuoy } from 'lucide-react';
import { Button, Card, PageHeader, StatusChip, SkeletonRows, Toast } from '../../../../components/ui.jsx';
import { apiFetch } from '../../../../lib/utils.js';

export default function OpsSupport() {
  const [rows, setRows] = useState(null);
  const [toast, setToast] = useState(null);
  const say = (m, e = false) => { setToast({ message: m, error: e }); setTimeout(() => setToast(null), 3400); };
  const load = useCallback(async () => { try { const r = await apiFetch('/api/ops/actions'); setRows(r.supportCases); } catch (e) { say(e.message, true); } }, []);
  useEffect(() => { load(); const t = setInterval(() => { if (!document.hidden) load(); }, 8000); return () => clearInterval(t); }, [load]);

  async function setStatus(c, decision) {
    try {
      await apiFetch('/api/ops/actions', { method: 'POST', body: { action: 'support.update', targetType: 'support_case', targetId: c.id, decision, reason: 'Updated from operations console (sandbox)' } });
      say(`${c.id} → ${decision}.`);
      load();
    } catch (e) { say(e.message, true); }
  }

  return (
    <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>
      <PageHeader title="Support tickets" subtitle="Queue, SLA status and assignment. Customer-visible status updates mirror these decisions." />
      {!rows ? <SkeletonRows n={3} /> : rows.length === 0 ? <Card>No tickets.</Card> : (
        <div className="space-y-3">
          {rows.map((c) => (
            <Card key={c.id}>
              <div className="flex flex-wrap items-center gap-2">
                <p className="flex items-center gap-2 font-extrabold"><LifeBuoy size={17} className="text-primary" /> {c.id} · {c.topic}</p>
                <span className="ml-auto"><StatusChip status={c.status} /></span>
              </div>
              <p className="mt-1.5 text-sm text-muted">{c.message}</p>
              <p className="mt-1 text-xs text-muted">{c.category} · Assignee: {c.assignee} · {new Date(c.createdAt).toLocaleString()}</p>
              <div className="mt-3 flex flex-wrap gap-2">
                <Button variant="outline" className="!py-1.5 !text-xs" onClick={() => setStatus(c, 'In progress')}>Start progress</Button>
                <Button variant="outline" className="!py-1.5 !text-xs" onClick={() => setStatus(c, 'Resolved')}>Resolve</Button>
                <Button className="!py-1.5 !text-xs" onClick={() => setStatus(c, 'Escalated')}>Escalate</Button>
              </div>
            </Card>
          ))}
        </div>
      )}
      <Toast toast={toast} />
    </motion.div>
  );
}
