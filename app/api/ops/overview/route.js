import { json, fail, requireRole } from '../../../../server/http.js';
import { loadState } from '../../../../server/store.js';
export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';
export async function GET(req) {
  const gate = await requireRole(req, ['support_agent', 'operations', 'risk_reviewer', 'admin']);
  if (gate.error) return fail(gate.error, 403);
  const state = await loadState();
  return json({
    ok: true,
    stats: {
      volumeMinorLRD: state.ledger.filter(e=>e.currency==='LRD'&&e.amountMinor>0).reduce((s,e)=>s+e.amountMinor,0),
      transactions: state.transactions.length,
      pending: state.transactions.filter(t=>t.status==='pending').length,
      openCases: state.supportCases.filter(c=>c.status==='Open').length,
      riskOpen: state.riskQueue.filter(r=>r.status==='Awaiting review').length,
      customers: 12840, merchants: state.merchants.length, successRate: '98.7%',
    },
    providers: [
      { name: 'Orange Money (sandbox adapter)', status: 'Operational — sandbox' },
      { name: 'Neon Postgres (app backend)', status: 'Operational' },
      { name: 'Bank transfer', status: 'Not yet enabled (feature flag)' },
      { name: 'Card processor', status: 'Pending certification' },
    ],
    recent: state.transactions.slice(0, 8),
  });
}
