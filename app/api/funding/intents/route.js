import { json, fail, getSessionUser } from '../../../../server/http.js';
import { createFundingIntent } from '../../../../server/payments.js';
import { fundingIntentSchema } from '../../../../lib/validation.js';
import { signDemoPayload } from '../../../../server/http.js';
export const runtime = 'nodejs';
export async function POST(req) {
  const parsed = fundingIntentSchema.safeParse(await req.json().catch(() => ({})));
  if (!parsed.success) return fail(parsed.error.issues[0]?.message || 'Invalid funding request.');
  const u = await getSessionUser(req);
  const intent = await createFundingIntent({ ...parsed.data, userId: u?.id });
  if (intent && intent.ok === false) return fail(intent.error, 422);
  const webhookPayload = { fundingId: intent.id, outcome: 'success' };
  // Sandbox: the "provider" approval is simulated by calling our own webhook
  // with a valid HMAC from the client stepper (see Wallet page). In production
  // this arrives from the provider + partner approval. Credit happens ONLY
  // inside confirmFunding after signature validation.
  return json({ ok: true, intent, demoWebhook: { payload: webhookPayload, signature: signDemoPayload(webhookPayload) } }, 201);
}
