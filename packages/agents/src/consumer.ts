/**
 * agents/consumer.ts —— 顾客 Agent 的画像与购物决策
 *
 * 虚拟顾客不是随机数发生器。它有倾向：预算、价格敏感度、品牌忠诚、尝鲜度、
 * 冲动率、饮食约束、常买品类。这些参数不是「配置」，是「自变量」：
 * 改一组参数，就能跑一次「如果这家店的顾客更价格敏感，促销还划算吗」的实验。
 *
 * @packageDocumentation
 */

import type { CategoryCode, Money, Quantity, SimTime, SkuId, VisitId } from '@sim/contracts';
import type { Intent } from '@sim/world';

export type DietaryTag =
  | 'vegetarian'
  | 'vegan'
  | 'halal'
  | 'gluten_free'
  | 'low_sugar'
  | 'none';

/** 顾客画像。一个画像可以被多个「到店」复用。 */
export interface ConsumerProfile {
  readonly id: string;
  readonly name: string;
  readonly householdSize: number;
  /** 单次到店预算上限。 */
  readonly tripBudget: Money;
  /** 价格敏感度，0~1。1 = 只买最便宜的。 */
  readonly priceSensitivity: number;
  /** 品牌忠诚，0~1。 */
  readonly brandLoyalty: number;
  /** 尝鲜度，0~1。影响新品与推荐接受率。 */
  readonly noveltySeeking: number;
  /** 冲动购买率，0~1。影响非计划购买。 */
  readonly impulseRate: number;
  readonly dietary: readonly DietaryTag[];
  readonly preferredCategories: readonly CategoryCode[];
  readonly dislikedCategories: readonly CategoryCode[];
  /** 每周到店次数。 */
  readonly visitsPerWeek: number;
  /** 偏好时段，0~1439（当天第几分钟）。 */
  readonly preferredMinutes: readonly number[];
  /** 常一起买的商品对。用于生成真实的购物篮结构。 */
  readonly affinity: readonly AffinityRule[];
}

/** 商品关联规则。support/confidence/lift 的分析结果也可以回填成这个形状。 */
export interface AffinityRule {
  readonly a: SkuId;
  readonly b: SkuId;
  /** 0~1。看到 a 时买 b 的概率增量。 */
  readonly strength: number;
}

/** 一次到店。 */
export interface ShoppingTrip {
  readonly id: VisitId;
  readonly profileId: string;
  readonly at: SimTime;
  /** 本次预算。可以因促销/发薪日而偏离基线。 */
  readonly budget: Money;
  /** 本次的购物任务：补货、做饭、路过、专门买某物。 */
  readonly mission: 'weekly_stockup' | 'dinner' | 'top_up' | 'browse' | 'specific';
}

/**
 * 购物篮里的一行决策。
 * reason 是数据科学的标签：计划内 / 促销 / 冲动 / 替代。
 * 没有它，只能分析「买了什么」，无法分析「为什么买」。
 */
export interface BasketChoice {
  readonly sku: SkuId;
  readonly quantity: Quantity;
  readonly reason: 'planned' | 'promotion' | 'impulse' | 'substitute' | 'affinity';
  /** 若为替代，原本想买什么。 */
  readonly substitutedFor?: SkuId;
  /** 决策时的货架价。用于价格弹性分析。 */
  readonly priceSeen: Money;
}

/** 顾客对一次到店的总结。用于生成 VisitEnded 与后续画像更新。 */
export interface TripOutcome {
  readonly trip: VisitId;
  readonly choices: readonly BasketChoice[];
  readonly spend: Money;
  readonly abandoned: boolean;
  readonly abandonReason?: 'over_budget' | 'out_of_stock' | 'price_shock' | 'queue_too_long';
}

// ------------------------------------------------------------
//  决策引擎（吸收 _4 的三分支）：规则 / 效用 / LLM
//  三种引擎共享同一个约束：产出的是 Intent，不是事实。
// ------------------------------------------------------------
export type ConsumerDecisionEngine =
  | { readonly kind: 'ruleBased'; readonly rules: readonly ConsumerRule[] }
  | { readonly kind: 'utilityBased'; readonly utilityFn: string }
  | { readonly kind: 'llmBased'; readonly promptTemplate: string; readonly modelVersion?: string };

export interface ConsumerRule {
  /** 人类可读条件，如 "price < 10 && category === 'produce'"。 */
  readonly condition: string;
  readonly action: Intent;
  readonly priority: number;
}

/** 一个可运行的顾客 Agent。 */
export interface ConsumerAgent {
  readonly id: string;
  readonly profile: ConsumerProfile;
  readonly engine: ConsumerDecisionEngine;
}
