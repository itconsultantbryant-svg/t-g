// Server-side payment services (sandbox adapters over Neon-backed state).
// Rules enforced here, never in the browser:
//  - PIN verified server-side (hashed, never stored raw)
//  - Balance derived from the ledger; insufficient funds rejected
//  - Idempotency keys make retries safe (no double debit)
//  - A payment is only "confirmed" after this service posts ledger entries
//  - Cross-user notifications/events are emitted in the same mutation
import {
  loadState, saveState, balanceOf, postLedger, recordTransaction,
  verifyPin, walletIdFor, newId, newRef, audit, notify,
} from './store.js';
import { demoFeeMinor } from '../lib/format.js';

const CUSTOMER = 'usr_hawa';

export function resolveIntentIn(state, code) {
  const intent = state.intents[String(code).trim().toUpperCase()];
  if (!intent) return { ok: false, error: 'Payment code not found. Check the code and try again.' };
  if (intent.status === 'paid') return { ok: false, error: 'This payment has already been completed.' };
  if (intent.status === 'cancelled') return { ok: false, error: 'This payment was cancelled.' };
  if (intent.status !== 'paid' && new Date(intent.expiresAt) < new Date()) {
    intent.status = 'expired';
    return { ok: false, error: 'This payment code has expired. Ask the merchant for a new one.' };
  }
  return { ok: true, intent: publicIntent(intent) };
}

export function publicIntent(i) {
  return {
    code: i.code, merchantId: i.merchantId, merchantName: i.merchantName, branch: i.branch,
    amountMinor: i.amountMinor, currency: i.currency, feeMinor: i.feeMinor,
    totalMinor: i.amountMinor + i.feeMinor, status: i.status, expiresAt: i.expiresAt,
    reference: i.reference || '', transactionRef: i.transactionRef || '',
  };
}

export async function resolveIntent(code) {
  const state = await loadState();
  const r = resolveIntentIn(state, code);
  return r;
}

export async function authorizeIntent({ code, currency, pin, idempotencyKey, simulateDelay, userId }) {
  const payerId = userId || CUSTOMER;
  const state = await loadState();
  if (state.idempotency[idempotencyKey]) return { ok: true, replayed: true, ...state.idempotency[idempotencyKey] };

  const resolved = resolveIntentIn(state, code);
  if (!resolved.ok) { await saveState(state); return { ok: false, error: resolved.error }; }
  const intent = state.intents[resolved.intent.code];

  if (intent.currency !== currency) return { ok: false, error: `This payment is in ${intent.currency}. Switch wallet currency and retry.` };
  if (!verifyPin(state, payerId, pin)) return { ok: false, error: 'Incorrect PIN. Three failed attempts will lock payments.' };

  const total = intent.amountMinor + intent.feeMinor;
  if (balanceOf(state, payerId, currency) < total) return { ok: false, error: 'Insufficient balance in this currency. Fund your wallet first.' };

  if (simulateDelay) {
    intent.status = 'processing'; intent.payerId = payerId; // NOT confirmed, nothing posted
    await saveState(state);
    return { ok: false, processing: true, error: '', intent: publicIntent(intent) };
  }

  const ref = newRef('TXN');
  const wallet = walletIdFor(state, payerId, currency);
  postLedger(state, wallet, currency, -intent.amountMinor, ref, `${intent.merchantName} — QR payment`);
  if (intent.feeMinor > 0) postLedger(state, wallet, currency, -intent.feeMinor, ref, 'Tap&Go payment fee (demo)');
  postLedger(state, 'ledger:merchant_payable', currency, intent.amountMinor, ref, `Payable to ${intent.merchantName}`);
  postLedger(state, 'ledger:fees', currency, intent.feeMinor, ref, 'Tap&Go fee income (demo)');

  intent.status = 'paid'; intent.payerId = payerId;
  intent.transactionRef = ref;
  const tx = recordTransaction(state, {
    id: newId('txn'), ref, counterparty: intent.merchantName, detail: `${intent.branch} · QR payment`,
    amountMinor: -intent.amountMinor, currency, type: 'merchant_payment', status: 'confirmed', userId: payerId,
    feeMinor: intent.feeMinor, method: 'Tap&Go QR', createdAt: new Date().toISOString(),
  });
  audit(state, payerId, 'payment.authorize', 'payment_intent', intent.code, ref);
  notify(state, 'merchant_owner', 'payment', 'Payment received', `${intent.merchantName}: ${currency} ${intent.amountMinor} confirmed · ${ref}`, '/merchant/transactions');
  notify(state, 'customer', 'payment', 'Payment confirmed', `Paid ${intent.merchantName} · ${ref}`, '/activity');
  const result = { transaction: tx, intent: publicIntent(intent) };
  state.idempotency[idempotencyKey] = result;
  await saveState(state);
  return { ok: true, ...result };
}

export async function settleProcessing(code) {
  // Sandbox: a follow-up poll finalizes a "processing" intent like a delayed
  // provider confirmation arriving. Posts ledger exactly once.
  const state = await loadState();
  const intent = state.intents[String(code).toUpperCase()];
  if (!intent) return { ok: false };
  if (intent.status === 'paid') return { ok: true, intent: publicIntent(intent) };
  if (intent.status !== 'processing') return { ok: true, intent: publicIntent(intent) };
  const currency = intent.currency;
  const payerId = intent.payerId || CUSTOMER;
  if (balanceOf(state, payerId, currency) < intent.amountMinor + intent.feeMinor) {
    intent.status = 'pending';
    await saveState(state);
    return { ok: false, error: 'Insufficient balance when provider settled.' };
  }
  const ref = newRef('TXN');
  const wallet = walletIdFor(state, payerId, currency);
  postLedger(state, wallet, currency, -intent.amountMinor, ref, `${intent.merchantName} — QR payment`);
  if (intent.feeMinor > 0) postLedger(state, wallet, currency, -intent.feeMinor, ref, 'Tap&Go payment fee (demo)');
  postLedger(state, 'ledger:merchant_payable', currency, intent.amountMinor, ref, `Payable to ${intent.merchantName}`);
  postLedger(state, 'ledger:fees', currency, intent.feeMinor, ref, 'Tap&Go fee income (demo)');
  intent.status = 'paid'; intent.transactionRef = ref;
  recordTransaction(state, {
    id: newId('txn'), ref, counterparty: intent.merchantName, detail: `${intent.branch} · QR payment`,
    amountMinor: -intent.amountMinor, currency, type: 'merchant_payment', status: 'confirmed', userId: payerId,
    feeMinor: intent.feeMinor, method: 'Tap&Go QR', createdAt: new Date().toISOString(),
  });
  audit(state, 'provider-webhook', 'payment.settle', 'payment_intent', intent.code, ref);
  notify(state, 'merchant_owner', 'payment', 'Payment received', `${intent.merchantName}: ${currency} ${intent.amountMinor} confirmed · ${ref}`, '/merchant/transactions');
  notify(state, 'customer', 'payment', 'Payment confirmed', `Paid ${intent.merchantName} · ${ref}`, '/activity');
  await saveState(state);
  return { ok: true, intent: publicIntent(intent) };
}

export async function resolveRecipient(identifier) {
  const state = await loadState();
  const q = String(identifier).trim().toLowerCase().replace(/^@/, '').replace(/\s/g, '');
  const found = state.users.find((u) => u.handle?.toLowerCase() === q || u.phone.replace(/\s/g, '') === q)
    || state.directory.find((d) => d.handle.toLowerCase() === q || d.phone.replace(/\s/g, '') === q);
  if (!found) return { ok: false, error: 'No Tap&Go user matched. Check the handle or number.' };
  return { ok: true, recipient: { id: found.id, name: found.name, phone: found.phone, handle: found.handle, verified: found.verification === 'Verified' || !!found.verified } };
}

export async function sendTransfer({ recipientId, amountMinor, currency, note, pin, idempotencyKey, userId }) {
  const senderId = userId || CUSTOMER;
  const state = await loadState();
  if (state.idempotency[idempotencyKey]) return { ok: true, replayed: true, ...state.idempotency[idempotencyKey] };
  const recipient = state.users.find((u) => u.id === recipientId) || state.directory.find((d) => d.id === recipientId);
  if (!recipient) return { ok: false, error: 'Recipient not found.' };
  if (!verifyPin(state, senderId, pin)) return { ok: false, error: 'Incorrect PIN.' };
  const feeMinor = demoFeeMinor(amountMinor);
  const total = amountMinor + feeMinor;
  if (recipient.id === senderId) return { ok: false, error: 'You cannot send money to yourself.' };
  if (balanceOf(state, senderId, currency) < total) return { ok: false, error: 'Insufficient balance for amount + fee.' };

  const ref = newRef('TXN');
  const wallet = walletIdFor(state, senderId, currency);
  postLedger(state, wallet, currency, -amountMinor, ref, `Transfer to ${recipient.name}`);
  if (feeMinor > 0) postLedger(state, wallet, currency, -feeMinor, ref, 'Tap&Go transfer fee (demo)');
  const recipientWallet = walletIdFor(state, recipient.id, currency);
  if (recipientWallet) postLedger(state, recipientWallet, currency, amountMinor, ref, `Transfer from ${state.users.find(u=>u.id===senderId)?.name || 'Tap&Go user'}`);
  else postLedger(state, 'ledger:transfers', currency, amountMinor, ref, `Transfer to ${recipient.name} (demo credit)`);

  const tx = recordTransaction(state, {
    id: newId('txn'), ref, counterparty: recipient.name, detail: note ? `Money sent · ${note}` : `Money sent · @${recipient.handle}`,
    amountMinor: -amountMinor, currency, type: 'transfer_out', status: 'confirmed', feeMinor, userId: senderId,
    method: 'Tap&Go transfer', createdAt: new Date().toISOString(),
  });
  audit(state, CUSTOMER, 'transfer.send', 'user', recipient.id, ref);
  notify(state, 'customer', 'transfer', 'Money sent', `${amountMinor} ${currency} to ${recipient.name} · ${ref}`, '/activity');
  const result = { transaction: tx, feeMinor, totalMinor: total };
  state.idempotency[idempotencyKey] = result;
  await saveState(state);
  return { ok: true, ...result };
}

export async function createMerchantIntent({ amountMinor, currency, reference, expiryMinutes }) {
  const state = await loadState();
  const merchant = state.merchants[0];
  const code = `TG-${Math.random().toString(36).slice(2, 8).toUpperCase()}`;
  const intent = {
    code, merchantId: merchant.id, merchantName: merchant.name, branch: merchant.branch,
    amountMinor, currency, feeMinor: Math.round(amountMinor * 0.012), status: 'pending',
    expiresAt: new Date(Date.now() + expiryMinutes * 60e3).toISOString(), createdAt: new Date().toISOString(),
    reference: reference || '',
  };
  state.intents[code] = intent;
  audit(state, 'usr_owner', 'intent.create', 'payment_intent', code, `${currency} ${amountMinor}`);
  notify(state, 'customer', 'intent', 'New payment code', `${merchant.name} created a ${currency} payment code`, '/scan');
  await saveState(state);
  return publicIntent(intent);
}

export async function createFundingIntent({ provider, amountMinor, currency, phone, userId }) {
  const state = await loadState();
  const id = newId('fnd');
  const feeMinor = provider === 'orange_money' ? Math.round(amountMinor * 0.005) : 0;
  const intent = {
    id, provider, amountMinor, currency, phone: phone || '', feeMinor,
    status: 'pending', ref: newRef('FND'), userId: userId || CUSTOMER, createdAt: new Date().toISOString(),
  };
  state.funding[id] = intent;
  await saveState(state);
  return intent;
}

export async function confirmFunding(id, outcome) {
  const state = await loadState();
  const intent = state.funding[id];
  if (!intent) return { ok: false, error: 'Funding intent not found.' };
  if (intent.status !== 'pending') return { ok: true, replayed: true, intent };
  if (outcome === 'failed') {
    intent.status = 'failed';
    audit(state, 'provider-webhook', 'funding.failed', 'funding', id, intent.ref);
    await saveState(state);
    return { ok: true, intent };
  }
  const wallet = walletIdFor(state, intent.userId || CUSTOMER, intent.currency);
  postLedger(state, wallet, intent.currency, intent.amountMinor, intent.ref, `Wallet funding via ${intent.provider} (sandbox webhook)`);
  intent.status = 'successful';
  recordTransaction(state, {
    id: newId('txn'), ref: intent.ref, counterparty: 'Wallet funding',
    detail: intent.provider === 'orange_money' ? 'Orange Money (sandbox)' : 'Bank transfer (sandbox)',
    amountMinor: intent.amountMinor, currency: intent.currency, type: 'funding', status: 'confirmed',
    feeMinor: intent.feeMinor, method: 'Funding', userId: intent.userId || CUSTOMER, createdAt: new Date().toISOString(),
  });
  audit(state, 'provider-webhook', 'funding.confirm', 'funding', id, intent.ref);
  notify(state, 'customer', 'funding', 'Wallet funded', `${intent.amountMinor} ${intent.currency} credited via ${intent.provider} (sandbox)`, '/wallet');
  await saveState(state);
  return { ok: true, intent };
}

// ---------- Withdrawal / cash-out (sandbox) ----------
// PIN-authorized request -> provider webhook confirms -> ledger debit.
// No debit ever posts before the signed webhook confirms success.
export const WITHDRAW_MIN_MINOR = 10000;        // L$100.00 / $100.00
export const WITHDRAW_MAX_MINOR = 5000000;      // L$50,000.00 / $50,000.00 per request

export async function createWithdrawalIntent({ provider, amountMinor, currency, destination, pin, idempotencyKey, userId }) {
  const state = await loadState();
  const ownerId = userId || CUSTOMER;
  if (state.idempotency[idempotencyKey]) return { ok: true, replayed: true, intent: state.idempotency[idempotencyKey] };
  if (provider !== 'orange_money') return { ok: false, error: 'Bank cash-out is not enabled yet. Use Orange Money (sandbox).' };
  if (!verifyPin(state, ownerId, pin)) return { ok: false, error: 'Incorrect PIN.' };
  if (amountMinor < WITHDRAW_MIN_MINOR) return { ok: false, error: `Minimum withdrawal is ${currency} ${WITHDRAW_MIN_MINOR / 100}.` };
  if (amountMinor > WITHDRAW_MAX_MINOR) return { ok: false, error: `Maximum per withdrawal is ${currency} ${WITHDRAW_MAX_MINOR / 100}.` };
  const feeMinor = demoFeeMinor(amountMinor);
  const totalMinor = amountMinor + feeMinor;
  if (balanceOf(state, ownerId, currency) < totalMinor) {
    return { ok: false, error: 'Insufficient balance for this withdrawal + fee.' };
  }
  const id = newId('wd');
  const intent = {
    id, provider, amountMinor, feeMinor, totalMinor, currency,
    destination: destination || '', status: 'pending',
    ref: newRef('WD'), userId: ownerId, createdAt: new Date().toISOString(),
  };
  state.withdrawals ||= {};
  state.withdrawals[id] = intent;
  state.idempotency[idempotencyKey] = intent;
  audit(state, ownerId, 'withdrawal.request', 'withdrawal', id, intent.ref);
  await saveState(state);
  return { ok: true, intent };
}

export async function confirmWithdrawal(id, outcome) {
  const state = await loadState();
  state.withdrawals ||= {};
  const intent = state.withdrawals[id];
  if (!intent) return { ok: false, error: 'Withdrawal not found.' };
  if (intent.status !== 'pending') return { ok: true, replayed: true, intent };
  const ownerId = intent.userId || CUSTOMER;
  if (outcome === 'failed') {
    intent.status = 'failed';
    audit(state, 'provider-webhook', 'withdrawal.failed', 'withdrawal', id, intent.ref);
    notify(state, 'customer', 'withdrawal', 'Withdrawal failed', `${intent.ref} · ${intent.currency} ${intent.amountMinor} was not sent`, '/wallet');
    await saveState(state);
    return { ok: true, intent };
  }
  // Re-check funds at settlement (balance may have moved since request).
  if (balanceOf(state, ownerId, intent.currency) < intent.totalMinor) {
    intent.status = 'failed';
    audit(state, 'provider-webhook', 'withdrawal.failed_insufficient', 'withdrawal', id, intent.ref);
    await saveState(state);
    return { ok: true, intent };
  }
  const wallet = walletIdFor(state, ownerId, intent.currency);
  postLedger(state, wallet, intent.currency, -intent.amountMinor, intent.ref, `Cash-out via Orange Money (sandbox) → ${intent.destination}`);
  if (intent.feeMinor > 0) postLedger(state, wallet, intent.currency, -intent.feeMinor, intent.ref, 'Tap&Go withdrawal fee (demo)');
  postLedger(state, 'ledger:cashout_payable', intent.currency, intent.amountMinor, intent.ref, `Payable to Orange Money for ${intent.destination}`);
  postLedger(state, 'ledger:fees', intent.currency, intent.feeMinor, intent.ref, 'Tap&Go fee income (demo)');
  intent.status = 'successful';
  recordTransaction(state, {
    id: newId('txn'), ref: intent.ref, counterparty: 'Cash-out · Orange Money',
    detail: `To ${intent.destination} (sandbox)`,
    amountMinor: -intent.amountMinor, currency: intent.currency, type: 'withdrawal', status: 'confirmed',
    feeMinor: intent.feeMinor, method: 'Orange Money (sandbox)', userId: ownerId, createdAt: new Date().toISOString(),
  });
  audit(state, 'provider-webhook', 'withdrawal.confirm', 'withdrawal', id, intent.ref);
  notify(state, 'customer', 'withdrawal', 'Cash sent', `${intent.currency} ${intent.amountMinor} sent to ${intent.destination} · ${intent.ref}`, '/wallet');
  await saveState(state);
  return { ok: true, intent };
}

export async function merchantOverview() {
  const state = await loadState();
  const txns = state.transactions.filter((t) => t.type === 'merchant_payment' && t.status === 'confirmed');
  const today = txns.filter((t) => new Date(t.createdAt).toDateString() === new Date().toDateString());
  const byCurrency = {};
  for (const t of txns) {
    byCurrency[t.currency] ||= { count: 0, grossMinor: 0 };
    byCurrency[t.currency].count += 1;
    byCurrency[t.currency].grossMinor += Math.abs(t.amountMinor);
  }
  return {
    todayCount: today.length, byCurrency,
    recent: state.transactions.slice(0, 8),
    intents: Object.values(state.intents).slice(0, 8).map(publicIntent),
  };
}

export async function customerWallet(userId = CUSTOMER) {
  const state = await loadState();
  const u = state.users.find((x) => x.id === userId) || state.users[0];
  const nets = {};
  const mineAll = state.transactions.filter((t) => (t.userId ? t.userId === userId : userId === CUSTOMER));
  for (const c of ['LRD', 'USD']) {
    const mine = mineAll.filter((t) => t.currency === c);
    nets[c] = {
      currency: c, balanceMinor: balanceOf(state, userId, c),
      receivedMinor: mine.filter((t) => t.amountMinor > 0).reduce((s, t) => s + t.amountMinor, 0),
      sentMinor: mine.filter((t) => t.amountMinor < 0).reduce((s, t) => s + Math.abs(t.amountMinor), 0),
    };
  }
  return { user: { id: u.id, name: u.name, handle: u.handle, phone: u.phone, verification: u.verification || 'Not started', role: u.role }, wallets: nets, recent: mineAll.slice(0, 6) };
}
