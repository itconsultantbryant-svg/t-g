import { json, fail, getSessionUser } from '../../../../server/http.js';
import { claimTapSession } from '../../../../server/payments.js';
import { tapClaimSchema } from '../../../../lib/validation.js';
export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';
// Sender confirms with their PIN; money settles to the receiver immediately.
export async function POST(req) {
  const parsed = tapClaimSchema.safeParse(await req.json().catch(() => ({})));
  if (!parsed.success) return fail(parsed.error.issues[0]?.message || 'Invalid tap payment.');
  const u = await getSessionUser(req);
  const r = await claimTapSession({ ...parsed.data, userId: u?.id });
  if (!r.ok) return fail(r.error, 422);
  return json({ ok: true, transaction: r.transaction, session: r.session, feeMinor: r.feeMinor, totalMinor: r.totalMinor, replayed: !!r.replayed });
}
