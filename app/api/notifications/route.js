import { json, fail } from '../../../server/http.js';
import { loadState, saveState } from '../../../server/store.js';
export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';
export async function GET(req) {
  const role = new URL(req.url).searchParams.get('role') || req.headers.get('x-demo-role') || 'customer';
  const state = await loadState();
  const items = state.notifications.filter((n) => n.role === role);
  return json({ ok: true, notifications: items, unread: items.filter((n) => !n.read).length });
}
export async function POST(req) {
  const body = await req.json().catch(() => ({}));
  const state = await loadState();
  if (body.all) state.notifications.forEach((n) => { n.read = true; });
  else {
    const n = state.notifications.find((x) => x.id === body.id);
    if (!n) return fail('Notification not found.', 404);
    n.read = true;
  }
  await saveState(state);
  return json({ ok: true });
}
