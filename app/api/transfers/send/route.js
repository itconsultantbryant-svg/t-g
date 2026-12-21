import { json, fail, getSessionUser } from '../../../../server/http.js';
import { sendTransfer } from '../../../../server/payments.js';
import { transferSendSchema } from '../../../../lib/validation.js';
export const runtime = 'nodejs';
export async function POST(req) {
  const parsed = transferSendSchema.safeParse(await req.json().catch(() => ({})));
  if (!parsed.success) return fail(parsed.error.issues[0]?.message || 'Invalid transfer.');
  const u = await getSessionUser(req);
  const r = await sendTransfer({ ...parsed.data, userId: u?.id });
  if (!r.ok) return fail(r.error, 422);
  return json({ ok: true, transaction: r.transaction, feeMinor: r.feeMinor, totalMinor: r.totalMinor, replayed: !!r.replayed });
}
