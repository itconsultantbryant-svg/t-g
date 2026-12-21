import { json, fail } from '../../../../server/http.js';
import { resolveTapSession } from '../../../../server/payments.js';
import { tapResolveSchema } from '../../../../lib/validation.js';
export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';
export async function POST(req) {
  const parsed = tapResolveSchema.safeParse(await req.json().catch(() => ({})));
  if (!parsed.success) return fail('Enter the tap code.');
  const r = await resolveTapSession(parsed.data.code);
  if (!r.ok) return fail(r.error, 422);
  return json({ ok: true, session: r.session });
}
