import { z } from 'zod';

export const currencySchema = z.enum(['LRD', 'USD']);
export const amountMinorSchema = z.number().int().positive().max(500_000_000);

export const resolveIntentSchema = z.object({ code: z.string().trim().min(4).max(64) });

export const authorizeSchema = z.object({
  code: z.string().trim().min(4).max(64),
  currency: currencySchema,
  pin: z.string().regex(/^\d{4,6}$/, 'PIN must be 4–6 digits'),
  idempotencyKey: z.string().trim().min(8).max(128),
  simulateDelay: z.boolean().optional().default(false),
});

export const transferResolveSchema = z.object({
  identifier: z.string().trim().min(3).max(80),
});

export const transferSendSchema = z.object({
  recipientId: z.string().min(1),
  amountMinor: amountMinorSchema,
  currency: currencySchema,
  note: z.string().max(140).optional().default(''),
  pin: z.string().regex(/^\d{4,6}$/),
  idempotencyKey: z.string().trim().min(8).max(128),
});

export const merchantIntentSchema = z.object({
  amountMinor: amountMinorSchema,
  currency: currencySchema,
  reference: z.string().trim().max(40).optional().default(''),
  expiryMinutes: z.number().int().min(1).max(60).default(10),
});

export const fundingIntentSchema = z.object({
  provider: z.enum(['orange_money', 'mtn_momo', 'bank_transfer', 'tapgo_wallet']),
  amountMinor: amountMinorSchema,
  currency: currencySchema,
  phone: z.string().trim().max(20).optional().default(''),
});

export const supportCaseSchema = z.object({
  topic: z.string().trim().min(2).max(120),
  message: z.string().trim().min(5).max(2000),
  transactionRef: z.string().max(64).optional().default(''),
  category: z.enum(['transaction', 'card', 'account', 'merchant', 'fraud', 'other']).default('other'),
});

export const otpRequestSchema = z.object({ phone: z.string().trim().min(7).max(20) });
export const otpVerifySchema = z.object({ phone: z.string().trim().min(7).max(20), code: z.string().regex(/^\d{4,6}$/) });

export const cardFreezeSchema = z.object({ frozen: z.boolean() });

export const opsActionSchema = z.object({
  action: z.string().trim().min(2).max(80),
  targetType: z.string().trim().min(2).max(40),
  targetId: z.string().trim().min(1).max(80),
  reason: z.string().trim().max(500).optional().default(''),
  decision: z.string().trim().max(80).optional().default(''),
});

export const signupSchema = z.object({
  name: z.string().trim().min(2).max(80),
  phone: z.string().trim().min(7).max(20),
  pin: z.string().regex(/^\d{4,6}$/, 'PIN must be 4–6 digits'),
  code: z.string().regex(/^\d{4}$/, 'Enter the 4-digit code'),
});
export const loginSchema = z.object({
  phone: z.string().trim().min(7).max(20),
  pin: z.string().regex(/^\d{4,6}$/, 'PIN must be 4–6 digits'),
});

export const withdrawalIntentSchema = z.object({
  provider: z.enum(['orange_money', 'mtn_momo', 'bank_transfer']),
  amountMinor: amountMinorSchema,
  currency: currencySchema,
  destination: z.string().trim().min(7).max(40),
  pin: z.string().regex(/^\d{4,6}$/, 'Enter your PIN'),
  idempotencyKey: z.string().trim().min(8).max(128),
});

export const tapCreateSchema = z.object({
  amountMinor: amountMinorSchema.optional(),
  currency: currencySchema.default('LRD'),
  note: z.string().trim().max(80).optional().default(''),
});
export const tapResolveSchema = z.object({ code: z.string().trim().min(4).max(64) });
export const tapClaimSchema = z.object({
  sessionId: z.string().trim().min(4).max(64),
  code: z.string().trim().min(4).max(6),
  amountMinor: amountMinorSchema.optional(),
  pin: z.string().regex(/^\d{4,6}$/),
  idempotencyKey: z.string().trim().min(8).max(128),
});
