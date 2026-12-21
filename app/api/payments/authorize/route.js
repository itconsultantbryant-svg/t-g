import { json, fail, getSessionUser } from '../../../../server/http.js';
import { authorizeIntent } from '../../../../server/payments.js';
import { authorizeSchema } from '../../../../lib/validation.js';
export const runtime = 'nodejs';
export async function POST(req) {
  const parsed = authorizeSchema.safeParse(await req.json().catch(() => ({})));
  if (!parsed.success) return fail(parsed.error.issues[0]?.message || 'Invalid payment request.');
  const u = await getSessionUser(req);
  const r = await authorizeIntent({ ...parsed.data, userId: u?.id });
  if (r.processing) return json({ ok: false, processing: true, intent: r.intent }, 202);
  if (!r.ok) return fail(r.error, 422);
  return json({ ok: true, transaction: r.transaction, intent: r.intent, replayed: !!r.replayed });
}
