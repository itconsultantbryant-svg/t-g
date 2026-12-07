import { json } from '../../../server/http.js';
import { loadState } from '../../../server/store.js';
export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';
export async function GET(req) {
  const state = await loadState();
  const sp = new URL(req.url).searchParams;
  const q = (sp.get('q') || '').toLowerCase();
  const status = sp.get('status') || 'all';
  const currency = sp.get('currency') || 'all';
  const type = sp.get('type') || 'all';
  const rows = state.transactions.filter((t) =>
    (status === 'all' || t.status === status) &&
    (currency === 'all' || t.currency === currency) &&
    (type === 'all' || t.type === type) &&
    (!q || t.counterparty.toLowerCase().includes(q) || t.ref.toLowerCase().includes(q)));
  return json({ ok: true, transactions: rows, count: rows.length });
}
