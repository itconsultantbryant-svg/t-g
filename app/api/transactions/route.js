import { json, getSessionUser } from '../../../server/http.js';
import { loadState } from '../../../server/store.js';
export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';
export async function GET(req) {
  const state = await loadState();
  const me = await getSessionUser(req);
  const demoRole = req.headers.get('x-demo-role') || '';
  const staffView = me ? ['merchant_owner','merchant_staff','support_agent','operations','risk_reviewer','admin'].includes(me.role)
                       : ['merchant_owner','support_agent','operations','admin'].includes(demoRole);
  const sp = new URL(req.url).searchParams;
  const q = (sp.get('q') || '').toLowerCase();
  const status = sp.get('status') || 'all';
  const currency = sp.get('currency') || 'all';
  const type = sp.get('type') || 'all';
  const rows = state.transactions.filter((t) =>
    (staffView || (me ? (t.userId ? t.userId === me.id : me.id === 'usr_hawa') : true)) &&
    (status === 'all' || t.status === status) &&
    (currency === 'all' || t.currency === currency) &&
    (type === 'all' || t.type === type) &&
    (!q || t.counterparty.toLowerCase().includes(q) || t.ref.toLowerCase().includes(q)));
  return json({ ok: true, transactions: rows, count: rows.length });
}
