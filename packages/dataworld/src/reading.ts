/**
 * dataworld/reading.ts —— Agent 对新闻的解读
 *
 * 三个设计要点，都是从真实素材上压出来的：
 *
 * 1. 「读不出来」是一等公民。
 *    noise 分支让「忽略」变得可观测、可分析。reason 记录的不是新闻，
 *    是 Agent 的「世界模型」。
 *
 * 2. Magnitude 有两种给法，并行存在。
 *    explicit   ：LLM 直接给数（+0.15）
 *    directional：LLM 只给方向 + 强度，由 Resolver 换算
 *    两者都保留，是为了能做对照实验，而不是现在就选边。
 *
 * 3. confidence ≠ strength。
 *    strength  ：这件事本身影响多大
 *    confidence：Agent 对「我判断对了」有多大把握
 *
 * @packageDocumentation
 */

import type {
  CategoryCode,
  NewsSignalId,
  Onset,
  ReadingId,
  SimTime,
} from '@sim/contracts';
import type { Topic } from './news.js';

export type Direction = 'up' | 'down' | 'flat';

/** Agent「给数」的两种方式。 */
export type Magnitude =
  | {
      /** ① 直接给数值，如 +0.15（成本上浮 15%）。 */
      readonly kind: 'explicit';
      readonly value: number;
    }
  | {
      /** ② 只给方向和相对强度，由 Resolver 按品类斜率换算。 */
      readonly kind: 'directional';
      readonly direction: Direction;
      /** 0~1 相对强度。0.85 ≈ 红海危机级别；0.35 ≈ 区域天气事件。 */
      readonly strength: number;
    };

/** 噪声原因码。便于聚合统计；自由文本放在 reason 里。 */
export type NoiseReasonCode =
  | 'not_our_supply_chain'
  | 'wrong_geography'
  | 'wrong_category'
  | 'too_small'
  | 'already_priced_in'
  | 'unverifiable_source'
  | 'contradicted'
  | 'other';

/**
 * 对单条新闻的解读。
 * union 两侧都带 agentId / modelVersion，让「哪条被忽略」和「哪条被读成信号」
 * 都能追到具体是谁、用什么模型判的。
 */
export type Reading =
  | {
      readonly id: ReadingId;
      readonly kind: 'signal';
      readonly signalId: NewsSignalId;
      readonly topic: Topic;
      /**
       * 这条新闻影响的是「进货成本」还是「顾客需求」。
       * 运价上涨 → cost；消费者信心下降 → demand；两者都有 → both。
       * 没有这个字段，Resolver 无法决定把强度落到哪个通道。
       */
      readonly channel: 'cost' | 'demand' | 'both';
      readonly magnitude: Magnitude;
      /** 这次解读会传导到哪些品类。空数组 = 读出了信号但传不到本店。 */
      readonly affectedCategories: readonly CategoryCode[];
      /** 0~1 自信度。数据科学的核心分析对象。 */
      readonly confidence: number;
      /** 传导形状。缺失 = 瞬时。 */
      readonly onset?: Onset;
      /** 其他可能解读。保留分歧，比强行给一个答案更有价值。 */
      readonly alternatives?: readonly string[];
      /** 一句话理由。让「为什么这么读」可复核。 */
      readonly rationale: string;
      readonly agentId: string;
      readonly modelVersion: string;
      readonly at: SimTime;
    }
  | {
      readonly id: ReadingId;
      readonly kind: 'noise';
      readonly signalId: NewsSignalId;
      readonly reasonCode: NoiseReasonCode;
      /** 为什么忽略。这是整个项目最有分析价值的字段之一。 */
      readonly reason: string;
      readonly agentId: string;
      readonly modelVersion: string;
      readonly at: SimTime;
    };

/** 一次解读运行的产物。 */
export interface ReadingBatch {
  readonly id: string;
  readonly at: SimTime;
  readonly readings: readonly Reading[];
  readonly agentId: string;
  readonly modelVersion: string;
}

/**
 * 人工/规则复核。
 * 对应「理解不会自动统一，它要像类型一样被工程化」：复核结果回写到锚点集，
 * 而不是直接改 Agent。
 */
export interface ReadingReview {
  readonly reading: ReadingId;
  readonly reviewedBy: 'human' | 'rule';
  readonly verdict: 'agree' | 'disagree' | 'uncertain';
  /** 若不同意，正确的量级应该落在哪个锚点附近。 */
  readonly anchorCaseId?: string;
  readonly note?: string;
  readonly at: SimTime;
}
