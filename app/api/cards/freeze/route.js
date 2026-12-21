import { json, fail, getSessionUser } from '../../../../server/http.js';
import { loadState, saveState, audit } from '../../../../server/store.js';
import { cardFreezeSchema } from '../../../../lib/validation.js';
export const runtime = 'nodejs';
export async function POST(req) {
  const parsed = cardFreezeSchema.safeParse(await req.json().catch(() => ({})));
  if (!parsed.success) return fail('Invalid request.');
  const state = await loadState();
  const me = await getSessionUser(req);
  const card = me ? state.cards.find((c) => c.userId === me.id) : state.cards[0];
  if (!card) return fail('No card found for this account.', 404);
  card.frozen = parsed.data.frozen;
  card.status = card.frozen ? 'Frozen' : 'Active';
  audit(state, me?.id || 'usr_hawa', card.frozen ? 'card.freeze' : 'card.unfreeze', 'card', card.id);
  await saveState(state);
  return json({ ok: true, card });
}
