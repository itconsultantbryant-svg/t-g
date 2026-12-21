'use client';
import { useCallback, useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { Building2, FileCheck2 } from 'lucide-react';
import { Button, Card, PageHeader, StatusChip, SkeletonRows, Toast } from '../../../../components/ui.jsx';
import { apiFetch } from '../../../../lib/utils.js';

export default function OpsMerchants() {
  const [data, setData] = useState(null);
  const [toast, setToast] = useState(null);
  const say = (m, e = false) => { setToast({ message: m, error: e }); setTimeout(() => setToast(null), 3400); };
  const load = useCallback(async () => { try { setData(await apiFetch('/api/ops/actions')); } catch (e) { say(e.message, true); } }, []);
  useEffect(() => { load(); const t = setInterval(() => { if (!document.hidden) load(); }, 8000); return () => clearInterval(t); }, [load]);

  async function decide(m, decision) {
    try {
      await apiFetch('/api/ops/actions', { method: 'POST', body: { action: 'merchant.review', targetType: 'merchant', targetId: m.id, decision, reason: 'Sandbox review from operations console' } });
      say(`${m.name} → ${decision}. Decision audit-logged.`);
      load();
    } catch (e) { say(e.message, true); }
  }

  return (
    <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>
      <PageHeader title="Merchant onboarding review" subtitle="Document checklist and status decisions. Restricted documents stay access-logged in production." />
      {!data ? <SkeletonRows n={3} /> : (
        <div className="grid gap-4 md:grid-cols-2">
          {data.merchants.map((m) => (
            <Card key={m.id}>
              <div className="flex items-start justify-between gap-3">
                <p><span className="flex items-center gap-2 font-extrabold"><Building2 size={18} className="text-primary" /> {m.name}</span>
                  <span className="mt-0.5 block text-sm text-muted">{m.category} · {m.location}</span></p>
                <StatusChip status={m.status} />
              </div>
              <ul className="mt-3 space-y-1.5 text-sm text-muted">
                {['Business registration — on file (demo)', 'Settlement destination verified — masked •••', 'Authorised representative confirmed (demo)'].map((d) => (
                  <li key={d} className="flex items-center gap-2"><FileCheck2 size={15} className="text-success" /> {d}</li>
                ))}
              </ul>
              <p className="mt-2 text-xs text-muted">Settlement: {m.settlementDest} · Fees: {m.feeRate}</p>
              <div className="mt-4 flex gap-2">
                <Button className="!py-2" onClick={() => decide(m, 'Active')}>Approve</Button>
                <Button variant="outline" className="!py-2" onClick={() => decide(m, 'Pending review')}>Hold for review</Button>
              </div>
            </Card>
          ))}
        </div>
      )}
      <Toast toast={toast} />
    </motion.div>
  );
}
