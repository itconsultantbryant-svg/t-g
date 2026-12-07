import { json, fail } from '../../../../../server/http.js';
import { loadState } from '../../../../../server/store.js';
export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';
export async function GET(_req, { params }) {
  const { id } = await params;
  const state = await loadState();
  const intent = state.funding[id];
  if (!intent) return fail('Funding intent not found.', 404);
  return json({ ok: true, intent });
}
