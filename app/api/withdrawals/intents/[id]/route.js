import { json, fail, getSessionUser } from '../../../../../server/http.js';
import { loadState } from '../../../../../server/store.js';
export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';
export async function GET(req, { params }) {
  const { id } = await params;
  const state = await loadState();
  state.withdrawals ||= {};
  const intent = state.withdrawals[id];
  if (!intent) return fail('Withdrawal not found.', 404);
  const u = await getSessionUser(req);
  if (u && intent.userId !== u.id) return fail('Access denied.', 403);
  return json({ ok: true, intent });
}
