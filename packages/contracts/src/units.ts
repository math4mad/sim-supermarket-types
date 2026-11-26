/**
 * contracts/units.ts —— 金额、数量、比率
 *
 * 为什么金额/数量要用整数：
 *   0.1 + 0.2 !== 0.3。库存扣减与毛利核算每天都在做加减，浮点误差会累积成对不上的账。
 *   「库存准不准、账对不对」是进销存的两个硬指标，不是洁癖。
 *
 * @packageDocumentation
 */

import type { Brand } from './ids.js';

/**
 * 金额：整数「分」。1 元 = 100。
 * 展示层负责除以 100；领域层永远只做整数加减乘。
 */
export type Money = Brand<number, 'cent'>;

/**
 * 数量：整数「千分之一单位」。1 个 = 1000，0.25 kg = 250。
 * 支持散装称重，同时避免浮点误差。
 */
export type Quantity = Brand<number, 'milli-unit'>;

/** 重量：整数克。称重台与视觉识别用这个单位，不与 Quantity 混用。 */
export type Grams = Brand<number, 'gram'>;

/** 比率：0~1 的小数（折扣、置信度、毛利率）。与 Money/Quantity 刻意区分。 */
export type Ratio = Brand<number, 'ratio'>;

/** 把常量数字转成领域单位的唯一入口（实现层提供，类型层只声明形状）。 */
export interface UnitConstructors {
  readonly cents: (n: number) => Money;
  readonly milli: (n: number) => Quantity;
  readonly grams: (n: number) => Grams;
  readonly ratio: (n: number) => Ratio;
}
