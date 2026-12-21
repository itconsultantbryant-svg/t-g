import { json, fail } from '../../../../../server/http.js';
import { getTapSession } from '../../../../../server/payments.js';
export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';
export async function GET(_req, { params }) {
  const { id } = await params;
  const r = await getTapSession(id);
  if (!r.ok) return fail(r.error, 404);
  return json({ ok: true, session: r.session });
}
