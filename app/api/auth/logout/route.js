import { json, clearSessionCookie, sessionToken } from '../../../../server/http.js';
import { loadState, saveState } from '../../../../server/store.js';
import { destroySession } from '../../../../server/auth.js';
export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';
export async function POST(req) {
  const state = await loadState();
  destroySession(state, sessionToken(req));
  await saveState(state);
  return clearSessionCookie(json({ ok: true }));
}
