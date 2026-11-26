/**
 * schemas/parity.ts —— 类型与 schema 的漂移看门狗 · 吸收 _1
 *
 * 手写 interface 与 runtime schema 是两份定义，必然有漂移风险。
 * 这里用编译期断言把「漂移」变成一次 tsc 失败，而不是某天线上 500。
 *
 * 用 Extends 而不是 Equal：zod 解析产物是可变的，而领域类型是 readonly，
 * 「可变 → 只读」的赋值是合法的，所以单向可赋值已足以发现
 * 「schema 漏字段 / 字段类型写错」这类真实漂移。
 *
 * @packageDocumentation
 */

import { z } from 'zod';
import type {
  Money,
  Onset,
  PulseSource,
  Quantity,
  SimTime,
  WorldPulse,
} from '@sim/contracts';
import type { NewsSignal, Reading, ResolverConfig } from '@sim/dataworld';
import { onsetSchema, moneySchema, quantitySchema, simTimeSchema } from './common.js';
import { newsSignalSchema, readingSchema, resolverConfigSchema } from './data-world.js';
import { pulseSourceSchema, worldPulseSchema } from './world-pulse.js';

type Extends<A, B> = [A] extends [B] ? true : false;
type Equal<A, B> = Extends<A, B> extends true ? Extends<B, A> : false;
type Assert<T extends true> = T;

/** 去掉只读修饰，便于与 zod 产物做双向比较；基元与 brand 保持不变。 */
type DeepMutable<T> = T extends string | number | boolean | null | undefined
  ? T
  : T extends readonly (infer U)[]
    ? DeepMutable<U>[]
    : T extends object
      ? { -readonly [K in keyof T]: DeepMutable<T[K]> }
      : T;

// ── 单向：schema 产物必须能满足领域类型（漏字段/类型错会红）──
export type WorldPulseParity = Assert<Extends<z.infer<typeof worldPulseSchema>, WorldPulse>>;
export type ReadingParity = Assert<Extends<z.infer<typeof readingSchema>, Reading>>;
export type NewsSignalParity = Assert<Extends<z.infer<typeof newsSignalSchema>, NewsSignal>>;
export type ResolverParity = Assert<Extends<z.infer<typeof resolverConfigSchema>, ResolverConfig>>;
export type PulseSourceParity = Assert<Extends<z.infer<typeof pulseSourceSchema>, PulseSource>>;

// ── 双向：没有 union/branded-key 的简单形状必须完全相等 ──
export type OnsetParity = Assert<Equal<DeepMutable<Onset>, z.infer<typeof onsetSchema>>>;
export type MoneyParity = Assert<Equal<Money, z.infer<typeof moneySchema>>>;
export type QuantityParity = Assert<Equal<Quantity, z.infer<typeof quantitySchema>>>;
export type SimTimeParity = Assert<Equal<SimTime, z.infer<typeof simTimeSchema>>>;
