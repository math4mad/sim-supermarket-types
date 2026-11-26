/**
 * schemas/common.ts —— 边界层基元
 *
 * 全部使用 transform 转成 branded 类型：解析出口就是领域类型，
 * 不需要在调用处再手写一次 as。
 *
 * @packageDocumentation
 */

import { z } from 'zod';
import type {
  CategoryCode,
  Grams,
  Money,
  NewsSignalId,
  PulseId,
  Quantity,
  Ratio,
  ReadingId,
  SimTime,
  SkuId,
} from '@sim/contracts';

export const idSchema = z.string().min(1);

export const moneySchema = z.number().int().transform((n) => n as Money);
export const quantitySchema = z.number().int().transform((n) => n as Quantity);
export const gramsSchema = z.number().int().nonnegative().transform((n) => n as Grams);
export const ratioSchema = z.number().min(0).max(1).transform((n) => n as Ratio);
export const simTimeSchema = z.number().int().nonnegative().transform((n) => n as SimTime);

/** ISO 8601 时间。真实世界时间只出现在 Data World 一侧。 */
export const realDateSchema = z.iso.datetime({ offset: true });

export const categoryCodeSchema = z.string().min(1).transform((s) => s as CategoryCode);
export const newsSignalIdSchema = z.string().min(1).transform((s) => s as NewsSignalId);
export const pulseIdSchema = z.string().min(1).transform((s) => s as PulseId);
export const skuIdSchema = z.string().min(1).transform((s) => s as SkuId);
export const readingIdSchema = z.string().min(1).transform((s) => s as ReadingId);

/** 传导滞后形状。 */
export const onsetSchema = z.object({
  delayMinutes: z.number().min(0),
  rampMinutes: z.number().min(0),
});
