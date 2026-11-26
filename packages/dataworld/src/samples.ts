/**
 * dataworld/samples.ts —— 三条真实新闻的 Reading 压测记录 · 吸收 _1
 *
 * 用真材料试类型，比空想靠谱。这三条样本是锚点集的原始出处，
 * 也是「Reading 这个 union 撑不撑得住真实噪声」的物证。
 * 它们同时充当回归样例：类型改了，这里会先红。
 *
 * @packageDocumentation
 */

import type {
  CategoryCode,
  NewsSignalId,
  ReadingId,
  SimTime,
} from '@sim/contracts';
import type { Reading } from './reading.js';
import type { Topic } from './news.js';

const sig = (s: string): NewsSignalId => s as NewsSignalId;
const rid = (s: string): ReadingId => s as ReadingId;
const at = (n: number): SimTime => n as SimTime;
const cat = (s: string): CategoryCode => s as CategoryCode;

export const SAMPLE_READINGS: readonly Reading[] = [
  // 样本 A：明确可读的经济信号（红海危机 / 欧盟农产品）
  {
    id: rid('reading_redsea_001'),
    kind: 'signal',
    signalId: sig('news_redsea_001'),
    topic: 'shipping' as Topic,
    channel: 'cost',
    magnitude: { kind: 'directional', direction: 'up', strength: 0.85 },
    affectedCategories: [cat('grain'), cat('oil')],
    confidence: 0.9,
    alternatives: [
      '短期附加费，危机解除后回落（≠ 结构性成本上升）',
      '仅影响跨洲海运；本地小超市的进货成本是否传导，取决于所购品类',
    ],
    onset: { delayMinutes: 20, rampMinutes: 40 },
    rationale: '运价与战区风险同时上升，进货篮子中的进口品类承压。',
    agentId: 'data-agent-01',
    modelVersion: 'anchor-v1',
    at: at(42),
  },

  // 样本 B：看似相关，实则对超市无关 —— 噪声不是没信息，是「对我不构成信息」
  {
    id: rid('reading_congestion_002'),
    kind: 'noise',
    signalId: sig('news_congestion_002'),
    reasonCode: 'not_our_supply_chain',
    reason: '涉及跨洋干散货与集装箱拥堵；本地超市进货渠道为区域批发，无直接传导路径',
    agentId: 'data-agent-01',
    modelVersion: 'anchor-v1',
    at: at(43),
  },

  // 样本 C：模棱两可 —— strength 低、confidence 也低，两者不是一回事
  {
    id: rid('reading_atmospheric_003'),
    kind: 'signal',
    signalId: sig('news_atmospheric_003'),
    topic: 'weather' as Topic,
    channel: 'both',
    magnitude: { kind: 'directional', direction: 'up', strength: 0.35 },
    affectedCategories: [cat('fresh')],
    confidence: 0.45,
    alternatives: [
      '若该超市不进口美国西岸商品 → 应归为 noise',
      '若进口生鲜 → 影响可能在数周后经库存耗竭才显现（滞后）',
    ],
    onset: { delayMinutes: 30, rampMinutes: 60 },
    rationale: '区域天气扰动，影响范围与传导路径均不确定。',
    agentId: 'data-agent-01',
    modelVersion: 'anchor-v1',
    at: at(45),
  },
];

/** 锚点集里被样本直接指认的两条刻度。 */
export const ANCHOR_SIGNAL_IDS = [
  'news_redsea_001',
  'news_atmospheric_003',
] as const;
