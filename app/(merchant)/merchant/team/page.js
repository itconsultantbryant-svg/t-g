'use client';
import { useCallback, useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { MapPin, UserPlus, Users } from 'lucide-react';
import { Button, Card, Field, inputCls, PageHeader, StatusChip, Toast, SkeletonRows } from '../../../../components/ui.jsx';
import { apiFetch } from '../../../../lib/utils.js';

export default function TeamPage() {
  const [data, setData] = useState(null);
  const [name, setName] = useState('');
  const [role, setRole] = useState('Cashier');
  const [toast, setToast] = useState(null);
  const say = (m, e = false) => { setToast({ message: m, error: e }); setTimeout(() => setToast(null), 3400); };

  const load = useCallback(async () => { try { setData(await apiFetch('/api/merchant/team')); } catch (e) { say(e.message, true); } }, []);
  useEffect(() => { load(); }, [load]);

  async function invite(e) {
    e.preventDefault();
    try {
      await apiFetch('/api/merchant/team', { method: 'POST', body: { name, role } });
      say(`${name} invited as ${role} (sandbox). Staff permissions are enforced server-side in production.`);
      setName(''); load();
    } catch (err) { say(err.message, true); }
  }

  return (
    <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>
      <PageHeader title="Locations & staff" subtitle="Branches, cashiers and roles for Café Grand Bassa and its locations." />
      {!data ? <SkeletonRows n={3} /> : (
        <div className="grid gap-4 lg:grid-cols-2">
          <Card>
            <h2 className="flex items-center gap-2 font-extrabold"><MapPin size={18} className="text-primary" /> Locations</h2>
            <ul className="mt-3 space-y-2.5">
              {data.merchants.map((m) => (
                <li key={m.id} className="flex items-center justify-between rounded-2xl bg-appbg px-4 py-3">
                  <span><span className="block text-sm font-extrabold">{m.name}</span><span className="block text-xs text-muted">{m.category} · {m.location} · {m.feeRate}</span></span>
                  <StatusChip status={m.status} />
                </li>
              ))}
            </ul>
          </Card>
          <div className="space-y-4">
            <Card>
              <h2 className="flex items-center gap-2 font-extrabold"><Users size={18} className="text-primary" /> Staff</h2>
              <ul className="mt-3 space-y-2.5">
                {data.staff.map((s) => (
                  <li key={s.id} className="flex items-center justify-between rounded-2xl bg-appbg px-4 py-3">
                    <span><span className="block text-sm font-extrabold">{s.name}</span><span className="block text-xs text-muted">{s.role} · {s.location}</span></span>
                    <StatusChip status={s.status} />
                  </li>
                ))}
              </ul>
            </Card>
            <Card>
              <h2 className="flex items-center gap-2 font-extrabold"><UserPlus size={18} className="text-primary" /> Invite staff</h2>
              <form onSubmit={invite} className="mt-4 space-y-3">
                <Field label="Full name" htmlFor="nm"><input id="nm" className={inputCls} value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Comfort Zuo" required /></Field>
                <Field label="Role" htmlFor="rl">
                  <select id="rl" className={inputCls} value={role} onChange={(e) => setRole(e.target.value)}><option>Cashier</option><option>Shift lead</option><option>Manager</option></select>
                </Field>
                <Button type="submit" className="w-full"><UserPlus size={16} /> Send invite (demo)</Button>
              </form>
            </Card>
          </div>
        </div>
      )}
      <Toast toast={toast} />
    </motion.div>
  );
}
