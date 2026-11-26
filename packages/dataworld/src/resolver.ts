/**
 * dataworld/resolver.ts —— 方向 → 数值 的换算
 *
 * 这是「对照实验成立」的前提：explicit 与 directional 必须换算到同一量纲，
 * 才能比较谁更准。
 *
 * Resolver 是配置，不是代码：改斜率不改类型、不改 Agent；版本化它，
 * 让每条脉冲记住用了哪一版。
 *
 * @packageDocumentation
 */

import type { CategoryCode, Ratio } from '@sim/contracts';
import type { Magnitude } from './reading.js';

export interface ResolverConfig {
  readonly version: string;
  /**
   * 每个品类的换算斜率：costPressure ≈ strength × slope[category]。
   * 例如生鲜对运价更敏感，斜率更高；米面油更钝。
   */
  readonly slope: Readonly<Partial<Record<CategoryCode, number>>>;
  /** 饱和上限，防止线性外推出离谱值。 */
  readonly cap: number;
  /** 需求通道的斜率。 */
  readonly demandSlope: Readonly<Partial<Record<CategoryCode, number>>>;
  readonly notes?: string;
}

/** Resolver 的输出：结算后的两个标量通道。 */
export interface ResolvedPressure {
  readonly costPressure: number;
  readonly demandShifts: Readonly<Partial<Record<CategoryCode, number>>>;
  /** 换算用了哪一版规则。 */
  readonly resolverVersion: string;
}

/**
 * 换算函数。纯函数：同样的输入 + 同样的配置，永远同样的输出。
 * 这一条让「同一条新闻、同一版 Resolver、同一个 seed」可复现。
 */
export type Resolve = (
  magnitude: Magnitude,
  channel: 'cost' | 'demand' | 'both',
  categories: readonly CategoryCode[],
  config: ResolverConfig,
) => ResolvedPressure;

/** 置信度的校准：Agent 说 0.9 的时候，历史命中率是不是真的 90%。 */
export interface ConfidenceCalibration {
  readonly bucket: number;
  readonly predicted: number;
  readonly observed: number;
  readonly samples: number;
}

/** 一条判断的「自信 vs 实际」记录，用于画校准曲线。 */
export interface CalibrationPoint {
  readonly readingId: string;
  readonly confidence: Ratio;
  readonly outcome: 'correct' | 'incorrect' | 'unresolved';
}
