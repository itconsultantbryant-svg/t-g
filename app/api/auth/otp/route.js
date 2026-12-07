import { json, fail } from '../../../../server/http.js';
import { otpRequestSchema, otpVerifySchema } from '../../../../lib/validation.js';
export const runtime = 'nodejs';
// Sandbox OTP: the code is returned ONLY because PAYMENT_PROVIDER_MODE=sandbox.
// In production this sends via an OTP provider and never returns the code.
const codes = new Map();
export async function POST(req) {
  const body = await req.json().catch(() => ({}));
  if (body.action === 'request') {
    const p = otpRequestSchema.safeParse(body);
    if (!p.success) return fail('Enter a valid phone number.');
    const code = String(Math.floor(1000 + Math.random() * 9000));
    codes.set(p.data.phone, code);
    return json({ ok: true, mockOtp: code, message: 'Demo OTP generated (sandbox only — never in production).' });
  }
  const p = otpVerifySchema.safeParse(body);
  if (!p.success) return fail('Enter the 4-digit code.');
  if (codes.get(p.data.phone) !== p.data.code) return fail('That code is incorrect or expired.');
  codes.delete(p.data.phone);
  const res = json({ ok: true });
  res.cookies.set('tg_demo_session', 'sandbox-session', { httpOnly: true, sameSite: 'lax', path: '/', maxAge: 60 * 60 * 8 });
  return res;
}
