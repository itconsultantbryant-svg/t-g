import { json } from '../../../server/http.js';
import { customerWallet } from '../../../server/payments.js';
export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';
export async function GET() { return json({ ok: true, ...(await customerWallet()) }); }
