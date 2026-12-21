import { json, getSessionUser } from '../../../server/http.js';
import { loadState } from '../../../server/store.js';
export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';
export async function GET(req) { const s = await loadState(); const u = await getSessionUser(req); const cards = u ? s.cards.filter((c) => c.userId === u.id) : s.cards; return json({ ok: true, cards }); }
