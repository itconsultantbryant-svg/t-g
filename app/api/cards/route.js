import { json } from '../../../server/http.js';
import { loadState } from '../../../server/store.js';
export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';
export async function GET() { const s = await loadState(); return json({ ok: true, cards: s.cards }); }
