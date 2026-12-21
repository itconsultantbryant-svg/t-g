import { json, fail, setSessionCookie } from '../../../../server/http.js';
import { loginSchema } from '../../../../lib/validation.js';
import { loginUser } from '../../../../server/auth.js';
export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';
export async function POST(req) {
  const body = await req.json().catch(() => ({}));
  const parsed = loginSchema.safeParse(body);
  if (!parsed.success) return fail(parsed.error.issues[0]?.message || 'Enter your phone and PIN.');
  const r = await loginUser(parsed.data);
  if (!r.ok) return fail(r.error, 401);
  return setSessionCookie(json({ ok: true, user: r.user }), r.token);
}
