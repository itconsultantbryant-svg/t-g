import { json, getSessionUser } from '../../../server/http.js';
import { customerWallet } from '../../../server/payments.js';
export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';
export async function GET(req) { const u = await getSessionUser(req); return json({ ok: true, ...(await customerWallet(u?.id)) }); }
