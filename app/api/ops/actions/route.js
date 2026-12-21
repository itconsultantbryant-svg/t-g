import { json, fail, requireRole } from '../../../../server/http.js';
import { opsActionSchema } from '../../../../lib/validation.js';
import { loadState, saveState, audit, balanceOf } from '../../../../server/store.js';
import { ensureConfig, refundTransaction } from '../../../../server/payments.js';
export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';
const OPS_ROLES = ['support_agent', 'operations', 'risk_reviewer', 'admin'];

function safeUser(state, u) {
  return {
    id: u.id, name: u.name, phone: u.phone, handle: u.handle, role: u.role,
    verification: u.verification || 'Not started', status: u.status || 'Active',
    balances: { LRD: balanceOf(state, u.id, 'LRD'), USD: balanceOf(state, u.id, 'USD') },
    createdAt: u.createdAt || '',
  };
}

export async function POST(req) {
  const gate = await requireRole(req, OPS_ROLES);
  if (gate.error) return fail(gate.error, 403);
  const body = await req.json().catch(() => ({}));
  const parsed = opsActionSchema.safeParse(body);
  if (!parsed.success) return fail('Invalid action.');
  const { action, targetType, targetId, reason, decision } = parsed.data;
  const actor = gate.user?.id || gate.role;
  const state = await loadState();
  ensureConfig(state);

  // Refunds post compensating ledger entries (original record kept).
  if (action === 'payment.refund') {
    const r = await refundTransaction(targetId, actor, reason || decision || 'Ops refund');
    if (!r.ok) return fail(r.error, 422);
    return json({ ok: true, transaction: r.transaction });
  }

  const row = audit(state, actor, action, targetType, targetId, decision ? `${decision}${reason ? ' — ' + reason : ''}` : reason);
  if (targetType === 'support_case') { const c = state.supportCases.find(x=>x.id===targetId); if (c && decision) c.status = decision; }
  if (targetType === 'risk_case') { const r = state.riskQueue.find(x=>x.id===targetId); if (r && decision) r.status = decision; }
  if (targetType === 'merchant') { const m = state.merchants.find(x=>x.id===targetId); if (m && decision) m.status = decision; }
  if (targetType === 'user') {
    const u = state.users.find(x=>x.id===targetId);
    if (u) {
      if (action === 'user.freeze') u.status = 'Frozen';
      if (action === 'user.unfreeze') u.status = 'Active';
      if (action === 'user.verify') u.verification = decision || 'Verified';
      if (action === 'user.set_status') u.status = decision || u.status;
    }
  }
  if (targetType === 'config' && body.flagKey) {
    state.config.flags[body.flagKey] = body.flagValue !== false;
  }
  await saveState(state);
  return json({ ok: true, audit: row, config: state.config });
}

export async function GET(req) {
  const gate = await requireRole(req, OPS_ROLES);
  if (gate.error) return fail(gate.error, 403);
  const state = await loadState();
  ensureConfig(state);
  return json({
    ok: true,
    auditLog: state.audit,
    supportCases: state.supportCases,
    riskQueue: state.riskQueue,
    merchants: state.merchants,
    transactions: state.transactions,
    users: state.users.map((u) => safeUser(state, u)),
    funding: Object.values(state.funding || {}),
    withdrawals: Object.values(state.withdrawals || {}),
    tapSessions: Object.values(state.tapSessions || {}),
    config: state.config,
  });
}
