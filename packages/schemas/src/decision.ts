/**
 * schemas/decision.ts —— 店长 Agent 的结构化输出
 *
 * LLM 返回的不是一段「我认为应该涨价」的散文，而是 DecisionDraft：
 * intent + evidence + confidence + hypothesis。
 *
 * effect 不在 draft 里：把意图翻译成状态变化是 apply() 的职责，
 * 不能让模型直接写「库存 -10」。模型可以建议，系统负责执行与校验。
 *
 * @packageDocumentation
 */

import { z } from 'zod';
import { moneySchema, pulseIdSchema, quantitySchema, skuIdSchema } from './common.js';

export const intentDraftSchema = z.discriminatedUnion('kind', [
  z.object({
    kind: z.literal('restock'),
    sku: skuIdSchema,
    quantity: quantitySchema,
    supplier: z.string().min(1),
  }),
  z.object({
    kind: z.literal('reprice'),
    sku: skuIdSchema,
    newPrice: moneySchema,
    reason: z.enum(['supplier_cost', 'demand', 'competition', 'clearance']),
  }),
  z.object({
    kind: z.literal('ignore'),
    pulseId: pulseIdSchema.optional(),
    because: z.string().min(1),
  }),
]);

export const evidenceRefDraftSchema = z.discriminatedUnion('kind', [
  z.object({ kind: z.literal('pulse'), pulseId: pulseIdSchema }),
  z.object({
    kind: z.literal('stock_alert'),
    sku: skuIdSchema,
    alert: z.enum(['low', 'out', 'near_expiry']),
  }),
  z.object({
    kind: z.literal('kpi'),
    metric: z.string().min(1),
    window: z.string().min(1),
    value: z.number(),
  }),
  z.object({
    kind: z.literal('quote'),
    supplier: z.string().min(1),
    sku: skuIdSchema,
    unitCost: moneySchema,
  }),
  z.object({
    kind: z.literal('sales_history'),
    sku: skuIdSchema,
    days: z.number().int().positive(),
    units: z.number().nonnegative(),
  }),
  z.object({ kind: z.literal('price_book'), sku: skuIdSchema, currentPrice: moneySchema }),
  z.object({ kind: z.literal('policy'), ruleId: z.string().min(1) }),
]);

export const decisionDraftSchema = z.object({
  intent: intentDraftSchema,
  evidence: z.array(evidenceRefDraftSchema).min(1),
  confidence: z.number().min(0).max(1),
  hypothesis: z.string().optional(),
  onset: z
    .object({ delayMinutes: z.number().min(0), rampMinutes: z.number().min(0) })
    .optional(),
});
