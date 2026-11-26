/**
 * analytics/basket.ts —— 购物篮关联分析
 *
 * 输出形状同时可以「回填」到顾客 Agent 的 AffinityRule：
 * 分析结果不只是报表，它还改变下一轮模拟里的顾客行为。
 *
 * @packageDocumentation
 */

import type { Money, SkuId, TimeWindow } from '@sim/contracts';

/** 一条关联规则（啤酒 + 薯片）。 */
export interface BasketRule {
  readonly antecedents: readonly SkuId[];
  readonly consequents: readonly SkuId[];
  /** 支持度：同时出现在订单中的比例。 */
  readonly support: number;
  /** 置信度：买了 A 又买 B 的比例。 */
  readonly confidence: number;
  /** 提升度：>1 说明正相关。 */
  readonly lift: number;
}

export interface BasketRuleSet {
  readonly window: TimeWindow;
  readonly minSupport: number;
  readonly rules: readonly BasketRule[];
}

/** 单品的浏览-加购-移除漏斗。 */
export interface CartHeatInsight {
  readonly sku: SkuId;
  readonly viewCount: number;
  readonly addToCartCount: number;
  readonly removeCount: number;
  /** addRate = addToCart / view */
  readonly addRate: number;
  /** removalRate = remove / addToCart，反映价格或品质问题。 */
  readonly removalRate: number;
}

/** 弃购分析：金额与疑似原因。 */
export interface AbandonmentInsight {
  readonly window: TimeWindow;
  readonly abandonedCarts: number;
  readonly abandonedAmount: Money;
  readonly suspectedReason: 'price' | 'shipping' | 'stock' | 'unknown';
}
