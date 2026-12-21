import { json, fail, validDemoSignature } from '../../../../server/http.js';
import { confirmWithdrawal } from '../../../../server/payments.js';
export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';
export async function POST(req) {
  const raw = await req.text();
  const sig = req.headers.get('x-demo-signature') || '';
  if (!validDemoSignature(raw, sig)) return fail('Invalid webhook signature.', 401);
  let body; try { body = JSON.parse(raw); } catch { return fail('Malformed payload.'); }
  if (!body.withdrawalId) return fail('withdrawalId required.');
  const r = await confirmWithdrawal(body.withdrawalId, body.outcome === 'failed' ? 'failed' : 'success');
  if (!r.ok) return fail(r.error, 404);
  return json({ ok: true, intent: r.intent });
}
