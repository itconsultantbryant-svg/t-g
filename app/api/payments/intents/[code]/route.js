import { json, fail } from '../../../../../server/http.js';
import { loadState, saveState } from '../../../../../server/store.js';
import { publicIntent, settleProcessing } from '../../../../../server/payments.js';
export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';
export async function GET(_req, { params }) {
  const { code } = await params;
  const up = String(code).toUpperCase();
  // Delayed provider confirmation settles on poll (sandbox processing flow)
  await settleProcessing(up);
  const state = await loadState();
  const intent = state.intents[up];
  if (!intent) return fail('Payment intent not found.', 404);
  if ((intent.status === 'pending' || intent.status === 'processing') && new Date(intent.expiresAt) < new Date()) {
    intent.status = 'expired';
    await saveState(state);
  }
  return json({ ok: true, intent: publicIntent(intent) });
}
