import { json, fail } from '../../../../server/http.js';
import { resolveIntent } from '../../../../server/payments.js';
import { resolveIntentSchema } from '../../../../lib/validation.js';
export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';
export async function POST(req) {
  const parsed = resolveIntentSchema.safeParse(await req.json().catch(() => ({})));
  if (!parsed.success) return fail(parsed.error.issues[0]?.message || 'Invalid code.');
  const r = await resolveIntent(parsed.data.code);
  if (!r.ok) return fail(r.error, 422);
  return json({ ok: true, intent: r.intent });
}
