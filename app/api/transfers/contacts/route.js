import { json, getSessionUser } from '../../../../server/http.js';
import { listContacts } from '../../../../server/payments.js';
export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';
export async function GET(req) {
  const u = await getSessionUser(req);
  const q = new URL(req.url).searchParams.get('q') || '';
  return json({ ok: true, contacts: await listContacts(q, u?.id) });
}
