'use client';
import { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { Scale, Landmark, AlertTriangle, FileDown } from 'lucide-react';
import { Button, Card, PageHeader, SkeletonRows, Toast } from '../../../../components/ui.jsx';
import { apiFetch } from '../../../../lib/utils.js';
import { formatMoney } from '../../../../lib/format.js';

export default function SettlementsPage() {
  const [data, setData] = useState(null);
  const [toast, setToast] = useState(null);
  const say = (m, e = false) => { setToast({ message: m, error: e }); setTimeout(() => setToast(null), 3200); };
  useEffect(() => { apiFetch('/api/merchant/overview').then(setData).catch((e) => say(e.message, true)); }, []);

  const nextPayout = new Date(Date.now() + 2 * 864e5).toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'short' });

  function downloadReport() {
    const lines = ['Tap&Go settlement report (DEMO)', `Generated: ${new Date().toISOString()}`, 'Merchant: Café Grand Bassa (Sinkor, Monrovia)', ''];
    Object.entries(data?.byCurrency || {}).forEach(([cur, v]) => {
      const fees = Math.round(v.grossMinor * 0.012);
      lines.push(`${cur}: gross ${formatMoney(v.grossMinor, cur)} · fees ${formatMoney(fees, cur)} · refunds ${formatMoney(0, cur)} · net ${formatMoney(v.grossMinor - fees, cur)}`);
    });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([lines.join('\n')], { type: 'text/plain' }));
    a.download = 'tapgo-settlement-demo.txt'; a.click(); URL.revokeObjectURL(a.href);
    say('Settlement report downloaded (demo).');
  }

  return (
    <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>
      <PageHeader title="Settlements & reconciliation" subtitle="Gross, fees, refunds and net — per currency, never blended."
        action={<Button variant="outline" onClick={downloadReport} disabled={!data}><FileDown size={16} /> Download report</Button>} />
      {!data ? <SkeletonRows n={3} /> : (
        <>
          <div className="grid gap-4 md:grid-cols-2">
            {Object.entries(data.byCurrency || {}).map(([cur, v]) => {
              const fees = Math.round(v.grossMinor * 0.012);
              return (
                <Card key={cur}>
                  <h2 className="flex items-center gap-2 font-extrabold"><Scale size={18} className="text-primary" /> {cur} settlement</h2>
                  <dl className="mt-3 divide-y divide-line text-sm">
                    {[['Payments', String(v.count)], ['Gross', formatMoney(v.grossMinor, cur)], ['Tap&Go fees (demo 1.2%)', `− ${formatMoney(fees, cur)}`], ['Refunds', formatMoney(0, cur)], ['Net to settle', formatMoney(v.grossMinor - fees, cur)]].map(([k, val]) => (
                      <div key={k} className="flex justify-between py-2.5"><dt className="text-muted">{k}</dt><dd className="font-bold">{val}</dd></div>
                    ))}
                  </dl>
                  <p className="mt-3 flex items-center gap-2 rounded-2xl bg-appbg px-4 py-3 text-sm"><Landmark size={17} className="text-primary" /> Destination: <strong>Orange Money •••2030</strong> · Expected <strong>{nextPayout}</strong></p>
                </Card>
              );
            })}
          </div>
          <Card className="mt-4">
            <h2 className="flex items-center gap-2 font-extrabold"><AlertTriangle size={18} className="text-accent" /> Exceptions</h2>
            <p className="mt-2 text-sm text-muted">No settlement exceptions in the sandbox right now. Amount mismatches, duplicate webhooks and failed payouts will appear here with their references for reconciliation.</p>
          </Card>
        </>
      )}
      <Toast toast={toast} />
    </motion.div>
  );
}
