import { json, fail, getSessionUser } from '../../../../server/http.js';
export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';
export async function GET(req) {
  const user = await getSessionUser(req);
  if (!user) return fail('Not signed in.', 401);
  return json({ ok: true, user: { id: user.id, name: user.name, phone: user.phone, handle: user.handle, role: user.role, verification: user.verification || 'Not started' } });
}
