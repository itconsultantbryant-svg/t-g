import { NextResponse } from 'next/server';
import { createHmac, timingSafeEqual } from 'node:crypto';

export const json = (data, status = 200) => NextResponse.json(data, { status });
export const fail = (error, status = 400) => NextResponse.json({ ok: false, error }, { status });

// Demo role enforcement on the server (production: verified session claims).
// Client sends x-demo-role: customer | merchant_owner | support_agent | admin
export function requireRole(req, allowed) {
  const role = req.headers.get('x-demo-role') || 'customer';
  if (!allowed.includes(role)) {
    return { error: `Access denied for role "${role}". This area requires: ${allowed.join(' or ')}.` };
  }
  return { role };
}

export function validDemoSignature(rawBody, signature) {
  const secret = process.env.DEMO_WEBHOOK_SECRET || 'demo-secret-change-me';
  const expected = createHmac('sha256', secret).update(rawBody).digest('hex');
  try {
    return signature && timingSafeEqual(Buffer.from(expected), Buffer.from(signature));
  } catch { return false; }
}

export function signDemoPayload(payload) {
  const secret = process.env.DEMO_WEBHOOK_SECRET || 'demo-secret-change-me';
  return createHmac('sha256', secret).update(JSON.stringify(payload)).digest('hex');
}
