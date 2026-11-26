/**
 * schemas/world-pulse.ts —— 跨墙契约的运行时闸门
 *
 * @packageDocumentation
 */

import { z } from 'zod';
import { pulseIdSchema, newsSignalIdSchema, simTimeSchema, onsetSchema, categoryCodeSchema } from './common.js';

export const pulseSourceSchema = z.discriminatedUnion('mode', [
  z.object({ mode: z.literal('frozen'), trackId: z.string().min(1), seed: z.number() }),
  z.object({ mode: z.literal('live'), captureId: z.string().min(1) }),
]);

export const pulseProvenanceSchema = z.object({
  magnitudeKind: z.enum(['explicit', 'directional']),
  resolverVersion: z.string().optional(),
  agentId: z.string().min(1),
  modelVersion: z.string().min(1),
  readingIds: z.array(z.string().min(1)),
  summary: z.string().optional(),
});

export const worldPulseSchema = z.object({
  id: pulseIdSchema,
  at: simTimeSchema,
  derivedFrom: z.array(newsSignalIdSchema),
  costPressure: z.number(),
  demandShifts: z.record(categoryCodeSchema, z.number()),
  confidence: z.number().min(0).max(1),
  onset: onsetSchema.optional(),
  _provenance: pulseProvenanceSchema.optional(),
  _source: pulseSourceSchema.optional(),
});
