import { json, fail, getSessionUser } from '../../../../server/http.js';
import { createTapSession } from '../../../../server/payments.js';
import { tapCreateSchema } from '../../../../lib/validation.js';
export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';
// Receiver creates a device-tap session (6-digit code, 2-minute expiry).
export async function POST(req) {
  const parsed = tapCreateSchema.safeParse(await req.json().catch(() => ({})));
  if (!parsed.success) return fail(parsed.error.issues[0]?.message || 'Invalid tap session.');
  const u = await getSessionUser(req);
  const r = await createTapSession({ ...parsed.data, userId: u?.id });
  if (!r.ok) return fail(r.error, 422);
  return json({ ok: true, session: r.session }, 201);
}
