import { json, fail } from '../../../../server/http.js';
import { createMerchantIntent, publicIntent } from '../../../../server/payments.js';
import { merchantIntentSchema } from '../../../../lib/validation.js';
import { loadState } from '../../../../server/store.js';
export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';
export async function POST(req) {
  const parsed = merchantIntentSchema.safeParse(await req.json().catch(() => ({})));
  if (!parsed.success) return fail(parsed.error.issues[0]?.message || 'Invalid amount.');
  return json({ ok: true, intent: await createMerchantIntent(parsed.data) }, 201);
}
export async function GET() {
  const state = await loadState();
  return json({ ok: true, intents: Object.values(state.intents).map(publicIntent) });
}
