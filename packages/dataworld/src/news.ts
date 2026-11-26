/**
 * dataworld/news.ts —— 感知的原料
 *
 * Data World 是「记者」，不是「上帝」。
 * 它不凭空创造冲击，它读真实世界发生过的事，然后转述。
 *
 * 因此 NewsSignal 必须保留全文。解读的多样性正是这个项目的核心：
 * 同一句「运价上涨 200%」，一家进口食品超市和一家社区小超市读到的东西完全不同。
 *
 * @packageDocumentation
 */

import type { NewsSignalId, RealDate } from '@sim/contracts';

/** 主题标签。闭集，便于统计；新增主题是一次显式的代码变更。 */
export type Topic =
  | 'shipping'
  | 'energy'
  | 'weather'
  | 'policy'
  | 'geopolitics'
  | 'labor'
  | 'commodity'
  | 'retail'
  | 'other';

/** 信源。trust 是 Data World 内部的先验，不越过墙。 */
export interface NewsSource {
  readonly id: string;
  readonly name: string;
  readonly kind: 'wire' | 'newspaper' | 'government' | 'industry' | 'blog';
  /** 0~1。用于「打折信」策略：低信任源的同一条消息，权重更低。 */
  readonly trust: number;
}

/** 一条被感知到的新闻。 */
export interface NewsSignal {
  readonly id: NewsSignalId;
  /** 真实发布日（ISO 8601）。用于把真实史映射到 SimTime。 */
  readonly publishedAt: RealDate;
  readonly source: NewsSource;
  readonly title: string;
  /** 原文，不裁剪。这是解读的原料，裁了就失去多样性。 */
  readonly body: string;
  readonly lang: string;
  readonly url?: string;
  readonly topic?: Topic;
}

/** 一次采集的落盘结果。冻结模式下，它就是「史料库的一个切片」。 */
export interface NewsArchive {
  readonly id: string;
  readonly capturedAt: RealDate;
  readonly signals: readonly NewsSignal[];
  /** 采集时的检索条件，便于复现「为什么这批新闻」。 */
  readonly query: string;
}

/**
 * 采集策略。
 * 关键：采集与消费解耦。采集器可以每天跑，模拟可以 1000 倍速把三年跑完。
 */
export interface CapturePolicy {
  readonly sources: readonly string[];
  readonly topics: readonly Topic[];
  readonly maxSignalsPerDay: number;
  /** 低于这个信任度的源直接丢弃。 */
  readonly minTrust: number;
  /** 去重：标题相似度阈值。 */
  readonly dedupeThreshold: number;
}

/** 一次采集运行。live 模式跑完会沉淀成一条新的冻结轨迹。 */
export interface CaptureRun {
  readonly id: string;
  readonly mode: 'live' | 'replay';
  readonly from: RealDate;
  readonly to: RealDate;
  readonly archive: NewsArchive;
  readonly signalCount: number;
}
