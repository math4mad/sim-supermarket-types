/**
 * schemas/data-world.ts —— 越墙前的运行时校验
 *
 * 这是 Zod 在本项目最值钱的地方：
 *   · 作为 LLM 的结构化输出约束
 *   · 作为「墙」的运行时闸门：任何越过 WorldPulse 的东西都要过一遍
 *   · 作为类型漂移的看门狗（见 parity.ts）
 *
 * @packageDocumentation
 */

import { z } from 'zod';
import {
  categoryCodeSchema,
  newsSignalIdSchema,
  readingIdSchema,
  realDateSchema,
  simTimeSchema,
} from './common.js';

// ------------------------------------------------------------
//  NewsSignal
// ------------------------------------------------------------
export const topicSchema = z.enum([
  'shipping',
  'energy',
  'weather',
  'policy',
  'geopolitics',
  'labor',
  'commodity',
  'retail',
  'other',
]);

export const newsSourceSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1),
  kind: z.enum(['wire', 'newspaper', 'government', 'industry', 'blog']),
  trust: z.number().min(0).max(1),
});

export const newsSignalSchema = z.object({
  id: newsSignalIdSchema,
  publishedAt: realDateSchema,
  source: newsSourceSchema,
  title: z.string().min(1),
  body: z.string().min(1),
  lang: z.string().min(1),
  url: z.string().optional(),
  topic: topicSchema.optional(),
});

// ------------------------------------------------------------
//  Magnitude / Reading
// ------------------------------------------------------------
export const magnitudeSchema = z.discriminatedUnion('kind', [
  z.object({ kind: z.literal('explicit'), value: z.number() }),
  z.object({
    kind: z.literal('directional'),
    direction: z.enum(['up', 'down', 'flat']),
    strength: z.number().min(0).max(1),
  }),
]);

export const noiseReasonCodeSchema = z.enum([
  'not_our_supply_chain',
  'wrong_geography',
  'wrong_category',
  'too_small',
  'already_priced_in',
  'unverifiable_source',
  'contradicted',
  'other',
]);

export const readingSchema = z.discriminatedUnion('kind', [
  z.object({
    id: readingIdSchema,
    kind: z.literal('signal'),
    signalId: newsSignalIdSchema,
    topic: topicSchema,
    channel: z.enum(['cost', 'demand', 'both']),
    magnitude: magnitudeSchema,
    affectedCategories: z.array(categoryCodeSchema),
    confidence: z.number().min(0).max(1),
    onset: z
      .object({ delayMinutes: z.number().min(0), rampMinutes: z.number().min(0) })
      .optional(),
    alternatives: z.array(z.string()).optional(),
    rationale: z.string().min(1),
    agentId: z.string().min(1),
    modelVersion: z.string().min(1),
    at: simTimeSchema,
  }),
  z.object({
    id: readingIdSchema,
    kind: z.literal('noise'),
    signalId: newsSignalIdSchema,
    reasonCode: noiseReasonCodeSchema,
    reason: z.string().min(1),
    agentId: z.string().min(1),
    modelVersion: z.string().min(1),
    at: simTimeSchema,
  }),
]);

// ------------------------------------------------------------
//  Resolver
// ------------------------------------------------------------
export const resolverConfigSchema = z.object({
  version: z.string().min(1),
  slope: z.record(categoryCodeSchema, z.number()),
  cap: z.number(),
  demandSlope: z.record(categoryCodeSchema, z.number()),
  notes: z.string().optional(),
});
