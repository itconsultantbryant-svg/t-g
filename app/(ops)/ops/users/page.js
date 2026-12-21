'use client';
import { useCallback, useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { Search, Snowflake, Sun, BadgeCheck } from 'lucide-react';
import { Button, Card, Field, inputCls, PageHeader, StatusChip, SkeletonRows, Toast } from '../../../../components/ui.jsx';
import { apiFetch, cn } from '../../../../lib/utils.js';
import { formatMoney } from '../../../../lib/format.js';

export default function OpsUsers() {
  const [users, setUsers] = useState(null);
  const [q, setQ] = useState('');
  const [toast, setToast] = useState(null);
  const say = (m, e = false) => { setToast({ message: m, error: e }); setTimeout(() => setToast(null), 3400); };
  const load = useCallback(async () => { try { const r = await apiFetch('/api/ops/actions'); setUsers(r.users); } catch (e) { say(e.message, true); } }, []);
  useEffect(() => { load(); const t = setInterval(() => { if (!document.hidden) load(); }, 8000); return () => clearInterval(t); }, [load]);

  async function act(u, action, decision) {
    try {
      await apiFetch('/api/ops/actions', { method: 'POST', body: { action, targetType: 'user', targetId: u.id, decision, reason: 'From Ops users console' } });
      say(`${u.name}: ${action.replace('user.', '')} applied (audit-logged).`);
      load();
    } catch (e) { say(e.message, true); }
  }

  const rows = (users || []).filter((u) => !q || u.name.toLowerCase().includes(q.toLowerCase()) || u.phone.includes(q) || (u.handle || '').toLowerCase().includes(q.toLowerCase()));

  return (
    <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>
      <PageHeader title="Users" subtitle="Every Tap&Go account — balances, verification, freeze controls." />
      <Card className="mb-4">
        <Field label="Search users" htmlFor="q">
          <span className="relative block max-w-md"><Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted" />
            <input id="q" className={cn(inputCls, 'pl-10')} value={q} onChange={(e) => setQ(e.target.value)} placeholder="Name, handle or phone" /></span>
        </Field>
      </Card>
      {!users ? <SkeletonRows n={4} /> : rows.length === 0 ? <Card>No users match.</Card> : (
        <div className="space-y-3">
          {rows.map((u) => (
            <Card key={u.id} className="!p-4 sm:!p-5">
              <div className="flex flex-wrap items-center gap-3">
                <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-primary/10 text-primary font-extrabold">{u.name[0]}</span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate font-extrabold">{u.name} <span className="ml-1 text-xs font-semibold capitalize text-muted">{u.role.replace(/_/g, ' ')}</span></span>
                  <span className="block truncate text-xs text-muted">@{u.handle} · {u.phone}</span>
                </span>
                <span className="text-right text-sm">
                  <span className="block font-extrabold">{formatMoney(u.balances.LRD, 'LRD')}</span>
                  <span className="block text-xs text-muted">{formatMoney(u.balances.USD, 'USD')}</span>
                </span>
                <span className="flex flex-col items-end gap-1">
                  <StatusChip status={u.verification} />
                  <StatusChip status={u.status} />
                </span>
              </div>
              <div className="mt-3.5 flex flex-wrap gap-2">
                {u.verification !== 'Verified' && <Button variant="primary" className="!py-1.5 !text-xs" onClick={() => act(u, 'user.verify', 'Verified')}><BadgeCheck size={14} /> Mark verified</Button>}
                {u.status === 'Frozen'
                  ? <Button variant="outline" className="!py-1.5 !text-xs" onClick={() => act(u, 'user.unfreeze')}><Sun size={14} /> Unfreeze</Button>
                  : <Button variant="danger" className="!py-1.5 !text-xs" onClick={() => act(u, 'user.freeze')}><Snowflake size={14} /> Freeze account</Button>}
              </div>
            </Card>
          ))}
        </div>
      )}
      <Toast toast={toast} />
    </motion.div>
  );
}
