import { json, fail, getSessionUser, signDemoPayload } from '../../../../server/http.js';
import { createWithdrawalIntent } from '../../../../server/payments.js';
import { withdrawalIntentSchema } from '../../../../lib/validation.js';
export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';
// Creates a PIN-authorized cash-out request. Funds move ONLY when the
// signed provider webhook confirms (same pattern as funding).
export async function POST(req) {
  const parsed = withdrawalIntentSchema.safeParse(await req.json().catch(() => ({})));
  if (!parsed.success) return fail(parsed.error.issues[0]?.message || 'Invalid withdrawal request.');
  const u = await getSessionUser(req);
  const r = await createWithdrawalIntent({ ...parsed.data, userId: u?.id });
  if (!r.ok) return fail(r.error, 422);
  const payload = { withdrawalId: r.intent.id, outcome: 'success' };
  return json({ ok: true, intent: r.intent, replayed: !!r.replayed, demoWebhook: { payload, signature: signDemoPayload(payload) } }, 201);
}
