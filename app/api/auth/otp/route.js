import { json, fail, setSessionCookie } from '../../../../server/http.js';
import { otpRequestSchema } from '../../../../lib/validation.js';
import { createOtp, loginWithOtp } from '../../../../server/auth.js';
export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';
// OTPs are stored (hashed) in Neon state with 5-minute expiry.
// Sandbox mode returns the code for local testing; live mode must send via SMS.
export async function POST(req) {
  const body = await req.json().catch(() => ({}));
  if (body.action === 'request') {
    const p = otpRequestSchema.safeParse(body);
    if (!p.success) return fail('Enter a valid phone number.');
    const r = await createOtp(p.data.phone);
    if (!r.ok) return fail(r.error, 422);
    return json({ ok: true, mockOtp: r.mockOtp, message: r.mockOtp ? 'Demo code generated. In production this arrives by SMS.' : 'Code sent by SMS.' });
  }
  // { phone, code } -> OTP login for existing accounts
  if (!body.phone || !body.code) return fail('Enter your phone and the code.');
  const r = await loginWithOtp(body.phone, body.code);
  if (!r.ok) return fail(r.error, 401);
  return setSessionCookie(json({ ok: true, user: r.user }), r.token);
}
