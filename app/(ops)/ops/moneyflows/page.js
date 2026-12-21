'use client';
import { useCallback, useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { ArrowDownToLine, ArrowUpFromLine, Nfc, SlidersHorizontal } from 'lucide-react';
import { Button, Card, PageHeader, StatusChip, SkeletonRows, Toast } from '../../../../components/ui.jsx';
import { apiFetch, cn } from '../../../../lib/utils.js';
import { formatMoney, formatDateTime } from '../../../../lib/format.js';

const PROVIDERS = [
  { id: 'orange_money', label: 'Orange Money' },
  { id: 'mtn_momo', label: 'MTN MoMo' },
  { id: 'bank_transfer', label: 'Bank transfer' },
];

export default function MoneyFlows() {
  const [data, setData] = useState(null);
  const [toast, setToast] = useState(null);
  const say = (m, e = false) => { setToast({ message: m, error: e }); setTimeout(() => setToast(null), 3400); };
  const load = useCallback(async () => { try { setData(await apiFetch('/api/ops/actions')); } catch (e) { say(e.message, true); } }, []);
  useEffect(() => { load(); const t = setInterval(() => { if (!document.hidden) load(); }, 8000); return () => clearInterval(t); }, [load]);

  async function toggle(flagKey, value) {
    try {
      await apiFetch('/api/ops/actions', { method: 'POST', body: { action: 'config.set_flag', targetType: 'config', targetId: flagKey, decision: value ? 'enabled' : 'disabled', flagKey, flagValue: value, reason: 'Provider toggle from Ops console' } });
      say(`${flagKey} ${value ? 'enabled' : 'disabled'} — applies to live flows immediately.`);
      load();
    } catch (e) { say(e.message, true); }
  }

  const Section = ({ icon: Icon, title, rows, empty }) => (
    <Card className="!p-0 overflow-hidden">
      <h2 className="flex items-center gap-2 px-5 pt-5 font-extrabold"><Icon size={18} className="text-primary" /> {title} <span className="text-xs font-bold text-muted">({rows.length})</span></h2>
      {rows.length === 0 ? <p className="px-5 py-5 text-sm text-muted">{empty}</p> : (
        <ul className="divide-y divide-line px-5 py-2">
          {rows.slice(0, 12).map((r) => (
            <li key={r.id} className="flex flex-wrap items-center gap-3 py-3 text-sm">
              <span className="min-w-0 flex-1">
                <span className="block truncate font-bold">{r.ref} · <span className="capitalize">{String(r.provider).replace(/_/g, ' ')}</span></span>
                <span className="block text-xs text-muted">{r.destination || r.phone || ''} · {formatDateTime(r.createdAt)}</span>
              </span>
              <span className="font-extrabold">{formatMoney(r.amountMinor, r.currency)}</span>
              <StatusChip status={r.status} />
            </li>
          ))}
        </ul>
      )}
    </Card>
  );

  return (
    <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>
      <PageHeader title="Money flows & providers" subtitle="Deposits, cash-outs and tap transfers — plus live provider switches." />
      {!data ? <SkeletonRows n={4} /> : (
        <div className="space-y-4">
          <Card>
            <h2 className="flex items-center gap-2 font-extrabold"><SlidersHorizontal size={18} className="text-primary" /> Provider switches</h2>
            <p className="mt-1 text-sm text-muted">Orange Money &amp; MTN MoMo power deposits and cash-outs. Toggling applies instantly to customer flows.</p>
            <div className="mt-4 space-y-2.5">
              {PROVIDERS.map((p) => {
                const on = data.config?.flags?.[p.id] !== false;
                return (
                  <div key={p.id} className="flex items-center justify-between rounded-2xl bg-appbg px-4 py-3">
                    <span className="font-bold">{p.label}</span>
                    <button role="switch" aria-checked={on} aria-label={`${p.label} ${on ? 'enabled' : 'disabled'}`} onClick={() => toggle(p.id, !on)}
                      className={cn('relative h-7 w-12 rounded-full transition', on ? 'bg-success' : 'bg-line')}>
                      <span className={cn('absolute top-1 h-5 w-5 rounded-full bg-white shadow transition-all', on ? 'left-6' : 'left-1')} />
                    </button>
                  </div>
                );
              })}
            </div>
            <p className="mt-3 text-xs text-muted">Fees (demo): merchant 1.2% · funding 0.5% · withdrawal/send 1% capped. Shown to users before every confirmation.</p>
          </Card>

          <Section icon={ArrowDownToLine} title="Deposits (funding)" rows={data.funding || []} empty="No deposits yet — customer funding will appear here live." />
          <Section icon={ArrowUpFromLine} title="Withdrawals (cash-out)" rows={data.withdrawals || []} empty="No withdrawals yet." />
          <Card className="!p-0 overflow-hidden">
            <h2 className="flex items-center gap-2 px-5 pt-5 font-extrabold"><Nfc size={18} className="text-primary" /> Tap sessions <span className="text-xs font-bold text-muted">({(data.tapSessions || []).length})</span></h2>
            {(data.tapSessions || []).length === 0 ? <p className="px-5 py-5 text-sm text-muted">No device-tap sessions yet.</p> : (
              <ul className="divide-y divide-line px-5 py-2">
                {data.tapSessions.slice(0, 12).map((s) => (
                  <li key={s.id} className="flex flex-wrap items-center gap-3 py-3 text-sm">
                    <span className="min-w-0 flex-1"><span className="block truncate font-bold">Tap {s.id}</span><span className="block text-xs text-muted">{s.txRef || '—'} · {formatDateTime(s.createdAt)}</span></span>
                    <span className="font-extrabold">{s.amountMinor ? formatMoney(s.amountMinor, s.currency) : 'any amount'}</span>
                    <StatusChip status={s.status} />
                  </li>
                ))}
              </ul>
            )}
          </Card>
        </div>
      )}
      <Toast toast={toast} />
    </motion.div>
  );
}
