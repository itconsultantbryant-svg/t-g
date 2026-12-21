import { json, fail, setSessionCookie } from '../../../../server/http.js';
import { signupSchema } from '../../../../lib/validation.js';
import { signupUser, verifyOtp } from '../../../../server/auth.js';
export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';
export async function POST(req) {
  const parsed = signupSchema.safeParse(await req.json().catch(() => ({})));
  if (!parsed.success) return fail(parsed.error.issues[0]?.message || 'Check the form and try again.');
  // Phone must be verified with a fresh OTP before the account is created.
  const v = await verifyOtp(parsed.data.phone, parsed.data.code);
  if (!v.ok) return fail(v.error, 422);
  const r = await signupUser(parsed.data);
  if (!r.ok) return fail(r.error, 422);
  return setSessionCookie(json({ ok: true, user: r.user }, 201), r.token);
}
