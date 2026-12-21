import { json, fail, requireRole } from '../../../../server/http.js';
import { loadState, saveState, newId } from '../../../../server/store.js';
export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';
export async function GET(req) {
  const gate = await requireRole(req, ['merchant_owner', 'merchant_staff', 'admin']);
  if (gate.error) return fail(gate.error, 403);
  const s = await loadState();
  return json({ ok: true, staff: s.staff, merchants: s.merchants });
}
export async function POST(req) {
  const gate = await requireRole(req, ['merchant_owner', 'admin']);
  if (gate.error) return fail(gate.error, 403);
  const body = await req.json().catch(() => ({}));
  if (!body.name?.trim() || !body.role) return fail('Name and role are required.');
  const state = await loadState();
  const member = { id: newId('stf'), name: body.name.trim(), role: body.role, location: body.location || 'Sinkor, Monrovia', status: 'Invited' };
  state.staff.unshift(member);
  await saveState(state);
  return json({ ok: true, member }, 201);
}
