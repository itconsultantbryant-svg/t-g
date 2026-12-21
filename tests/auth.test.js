import { test } from 'node:test';
import assert from 'node:assert/strict';
import { signupUser, loginUser, createOtp, verifyOtp, sessionUser } from '../server/auth.js';
import { customerWallet } from '../server/payments.js';
import { loadState } from '../server/store.js';

const uniqPhone = () => `+23177${String(Math.floor(1000000 + Math.random() * 8999999))}`;

test('signup creates a real customer with empty LRD/USD wallets + session', async () => {
  const phone = uniqPhone();
  const r = await signupUser({ name: 'Test Signup', phone, pin: '1357' });
  assert.equal(r.ok, true);
  assert.equal(r.user.role, 'customer');
  const state = await loadState();
  assert.equal(sessionUser(state, r.token)?.id, r.user.id);
  const w = await customerWallet(r.user.id);
  assert.equal(w.wallets.LRD.balanceMinor, 0);
  assert.equal(w.wallets.USD.balanceMinor, 0);
});

test('duplicate phone signup is rejected', async () => {
  const phone = uniqPhone();
  assert.equal((await signupUser({ name: 'Dup One', phone, pin: '1357' })).ok, true);
  const second = await signupUser({ name: 'Dup Two', phone, pin: '1357' });
  assert.equal(second.ok, false);
});

test('PIN login works; wrong PIN rejected', async () => {
  const phone = uniqPhone();
  assert.equal((await signupUser({ name: 'Login User', phone, pin: '2468' })).ok, true);
  assert.equal((await loginUser({ phone, pin: '2468' })).ok, true);
  assert.equal((await loginUser({ phone, pin: '0000' })).ok, false);
  assert.equal((await loginUser({ phone: uniqPhone(), pin: '2468' })).ok, false);
});

test('seeded demo accounts keep PIN 2580 login', async () => {
  assert.equal((await loginUser({ phone: '+231770102030', pin: '2580' })).ok, true);
  assert.equal((await loginUser({ phone: '+231880445566', pin: '2580' })).ok, true);
});

test('OTP round-trip verifies and expires', async () => {
  const phone = uniqPhone();
  const created = await createOtp(phone);
  assert.equal(created.ok, true);
  assert.equal((await verifyOtp(phone, created.mockOtp)).ok, true);
  assert.equal((await verifyOtp(phone, created.mockOtp)).ok, false); // consumed
});

test('signed-up users can be found as transfer recipients', async () => {
  const { resolveRecipient } = await import('../server/payments.js');
  const phone = uniqPhone();
  const r = await signupUser({ name: 'Recv Person', phone, pin: '1357' });
  assert.equal(r.ok, true);
  const found = await resolveRecipient(r.user.handle);
  assert.equal(found.ok, true);
  assert.equal(found.recipient.id, r.user.id);
});
