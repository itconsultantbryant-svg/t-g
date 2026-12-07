import { json, fail, validDemoSignature } from '../../../../server/http.js';
import { confirmFunding } from '../../../../server/payments.js';
export const runtime = 'nodejs';
// Provider webhook: signature-validated, idempotent. Wallet is credited
// ONLY here — never from a client callback.
export async function POST(req) {
  const raw = await req.text();
  const sig = req.headers.get('x-demo-signature') || '';
  if (!validDemoSignature(raw, sig)) return fail('Invalid webhook signature.', 401);
  let body; try { body = JSON.parse(raw); } catch { return fail('Malformed payload.'); }
  if (!body.fundingId) return fail('fundingId required.');
  const r = await confirmFunding(body.fundingId, body.outcome === 'failed' ? 'failed' : 'success');
  if (!r.ok) return fail(r.error, 404);
  return json({ ok: true, intent: r.intent });
}
