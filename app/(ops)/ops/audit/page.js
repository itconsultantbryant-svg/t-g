'use client';
import { useCallback, useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { ScrollText } from 'lucide-react';
import { Card, PageHeader, SkeletonRows, EmptyState, Toast } from '../../../../components/ui.jsx';
import { apiFetch } from '../../../../lib/utils.js';

export default function OpsAudit() {
  const [rows, setRows] = useState(null);
  const [toast, setToast] = useState(null);
  const load = useCallback(async () => {
    try { const r = await apiFetch('/api/ops/actions'); setRows(r.auditLog); }
    catch (e) { setRows([]); setToast({ message: e.message, error: true }); setTimeout(() => setToast(null), 3200); }
  }, []);
  useEffect(() => { load(); const t = setInterval(() => { if (!document.hidden) load(); }, 8000); return () => clearInterval(t); }, [load]);
  return (
    <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>
      <PageHeader title="Audit log" subtitle="Actor, action, target and timestamp for every privileged or money-moving event. Sensitive fields are redacted." />
      {!rows ? <SkeletonRows n={4} /> : rows.length === 0 ? (
        <Card><EmptyState icon={ScrollText} title="No audit entries yet" text="Authorize a payment in Scan, fund your wallet, or take an ops action — entries will appear here." /></Card>
      ) : (
        <Card className="!p-0 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px] text-left text-sm">
              <thead className="bg-appbg text-xs uppercase tracking-wide text-muted">
                <tr><th className="px-5 py-3">Time</th><th className="px-5 py-3">Actor</th><th className="px-5 py-3">Action</th><th className="px-5 py-3">Target</th><th className="px-5 py-3">Detail</th></tr>
              </thead>
              <tbody className="divide-y divide-line">
                {rows.map((a) => (
                  <tr key={a.id}>
                    <td className="px-5 py-3 whitespace-nowrap text-muted">{new Date(a.at).toLocaleString()}</td>
                    <td className="px-5 py-3 font-semibold">{a.actor}</td>
                    <td className="px-5 py-3 font-mono text-xs">{a.action}</td>
                    <td className="px-5 py-3 whitespace-nowrap">{a.targetType} · <span className="font-mono text-xs">{a.targetId}</span></td>
                    <td className="px-5 py-3 text-muted">{a.detail}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}
      <Toast toast={toast} />
    </motion.div>
  );
}
