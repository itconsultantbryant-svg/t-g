import { json, fail, requireRole } from '../../../../server/http.js';
import { opsActionSchema } from '../../../../lib/validation.js';
import { loadState, saveState, audit } from '../../../../server/store.js';
export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';
const OPS_ROLES = ['support_agent', 'operations', 'risk_reviewer', 'admin'];
export async function POST(req) {
  const gate = await requireRole(req, OPS_ROLES);
  if (gate.error) return fail(gate.error, 403);
  const parsed = opsActionSchema.safeParse(await req.json().catch(() => ({})));
  if (!parsed.success) return fail('Invalid action.');
  const state = await loadState();
  const { action, targetType, targetId, reason, decision } = parsed.data;
  const row = audit(state, gate.role, action, targetType, targetId, decision ? `${decision}${reason ? ' — ' + reason : ''}` : reason);
  if (targetType === 'support_case') { const c = state.supportCases.find(x=>x.id===targetId); if (c && decision) c.status = decision; }
  if (targetType === 'risk_case') { const r = state.riskQueue.find(x=>x.id===targetId); if (r && decision) r.status = decision; }
  if (targetType === 'merchant') { const m = state.merchants.find(x=>x.id===targetId); if (m && decision) m.status = decision; }
  await saveState(state);
  return json({ ok: true, audit: row });
}
export async function GET(req) {
  const gate = await requireRole(req, OPS_ROLES);
  if (gate.error) return fail(gate.error, 403);
  const state = await loadState();
  return json({ ok: true, auditLog: state.audit, supportCases: state.supportCases, riskQueue: state.riskQueue, merchants: state.merchants, transactions: state.transactions });
}
