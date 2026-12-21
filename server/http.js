import { NextResponse } from 'next/server';
import { createHmac, timingSafeEqual } from 'node:crypto';
import { loadState } from './store.js';
import { sessionUser } from './auth.js';

export const json = (data, status = 200) => NextResponse.json(data, { status });
export const fail = (error, status = 400) => NextResponse.json({ ok: false, error }, { status });

export function sessionToken(req) {
  const cookie = req.headers.get('cookie') || '';
  const m = cookie.match(/(?:^|;\s*)tg_session=([^;]+)/);
  return m ? decodeURIComponent(m[1]) : null;
}

export async function getSessionUser(req) {
  const token = sessionToken(req);
  if (!token) return null;
  const state = await loadState();
  return sessionUser(state, token);
}

/** Prefer the real signed-in user; fall back to the sandbox x-demo-role header. Returns {role, user}. */
export async function requireRole(req, allowed) {
  const user = await getSessionUser(req);
  if (user) {
    if (!allowed.includes(user.role)) return { error: `Access denied for "${user.name}" (${user.role}). This area requires: ${allowed.join(' or ')}.` };
    return { role: user.role, user };
  }
  const role = req.headers.get('x-demo-role') || 'customer';
  if (!allowed.includes(role)) {
    return { error: `Access denied for role "${role}". This area requires: ${allowed.join(' or ')}. Sign in to continue.` };
  }
  return { role, user: null };
}

export function setSessionCookie(res, token) {
  res.cookies.set('tg_session', token, {
    httpOnly: true, sameSite: 'lax', path: '/',
    secure: process.env.NODE_ENV === 'production',
    maxAge: 7 * 24 * 3600,
  });
  return res;
}
export function clearSessionCookie(res) {
  res.cookies.set('tg_session', '', { httpOnly: true, sameSite: 'lax', path: '/', maxAge: 0 });
  return res;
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
