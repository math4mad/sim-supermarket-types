/**
 * dataworld/anchors.ts —— 锚点集（理解的基准）· 吸收 _1
 *
 * 类型是结构的基准，锚点集是理解的基准。
 * 编译器只能验「形状对不对」，验不了「0.85 是不是同一个 0.85」。
 *   · 你定义「strength=0.85 表示影响很强」 —— 没用，各自解读
 *   · 你锚定「0.85 ≈ 红海危机级别的全球航运冲击」 —— 才有用
 *
 * 这一层不是类型，是语料。它必须持续用真实材料喂，并和类型同等对待：
 * 类型会报错，锚点集不会。
 *
 * @packageDocumentation
 */

import type { NewsSignalId, ReadingId, SimTime } from '@sim/contracts';
import type { Topic as NewsTopic } from './news.js';

export interface StrengthAnchor {
  /** 0~1 */
  readonly strength: number;
  /** 一句人类可读的刻度描述 */
  readonly label: string;
  /** 指向一条真实样本，让刻度可指认而不是可描述 */
  readonly exampleSignalId?: NewsSignalId;
  readonly note?: string;
}

export interface AnchorSet {
  readonly version: string;
  readonly anchors: readonly StrengthAnchor[];
  /** 刻度维护约定：谁能改、多久复核一次 */
  readonly maintenance?: string;
}

/**
 * 默认刻度（v1）。数值来自 2026-11 的三条真实新闻压测：
 * 样本 A（红海危机）/ 样本 B（港口拥堵，判为噪声）/ 样本 C（大气河流）。
 */
export const STRENGTH_ANCHORS: AnchorSet = {
  version: 'strength-v1',
  maintenance:
    '每新增 10 条真实样本复核一次；Agent 判断与锚点不一致时先记录偏差，不要急着改 Agent。',
  anchors: [
    { strength: 0.1, label: '一条地方性新闻，几乎无传导' },
    {
      strength: 0.3,
      label: '区域天气事件（样本 C 的大气河流）',
      exampleSignalId: 'news_atmospheric_003' as NewsSignalId,
    },
    { strength: 0.5, label: '全国性政策调整' },
    {
      strength: 0.85,
      label: '红海危机级别的全球航运冲击（样本 A）',
      exampleSignalId: 'news_redsea_001' as NewsSignalId,
    },
    { strength: 1.0, label: '理论最大值，至今未出现' },
  ],
};

// ------------------------------------------------------------
//  复核回路：偏差不是错误，偏差是「类型和新理解要长」的信号。
//  lag 这个洞就是这么被发现的 —— 如果当时只是「纠正 Agent」，
//  就永远不会发现类型缺了 onset。
// ------------------------------------------------------------
export type CalibrationVerdict = 'aligned' | 'drifted' | 'anchor_gap';

export interface CalibrationRecord {
  readonly id: string;
  readonly at: SimTime;
  readonly readingId: ReadingId;
  readonly topic?: NewsTopic;
  /** Agent 给的值 */
  readonly agentStrength: number;
  /** 锚点集里最接近的刻度 */
  readonly anchorStrength: number;
  /** agentStrength - anchorStrength */
  readonly delta: number;
  readonly verdict: CalibrationVerdict;
  readonly note?: string;
  readonly _agentId?: string;
  readonly _modelVersion?: string;
}
