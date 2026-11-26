/**
 * dataworld/source.ts —— 双模式：冻结轨道 / 自由感知
 *
 * 开关在 Data World 一侧，超市世界完全无感。
 *   Mode A: frozen —— 预录 NewsSignal 序列 + 固定 seed，逐帧可重复
 *   Mode B: live   —— Agent 实时感知，每次不同；跑完自动沉淀成一条新冻结轨道
 *
 * 两种模式在类型上完全一样，只是 NewsSignal[] 的来源不同。
 * 这正是「可复现」与「真演化」能共存的原因：自由感知跑完落盘，就变成下一轮的冻结轨道。
 *
 * @packageDocumentation
 */

import type { NewsSignalId, PulseSource } from '@sim/contracts';
import type { CaptureRun } from './news.js';

/** 一帧：某个模拟时刻，基于哪几条解读，产出了哪条脉冲。 */
export interface PulseFrame {
  readonly at: number;
  readonly readingIds: readonly string[];
  readonly pulseId?: string;
}

/** 冻结轨道。教学、对照实验、回归测试都用它。 */
export interface FrozenTrack {
  readonly id: string;
  readonly seed: number;
  readonly resolverVersion: string;
  /** 按时间排序的新闻序列。只存 ID，正文在 NewsArchive 里。 */
  readonly signals: readonly NewsSignalId[];
  readonly frames: readonly PulseFrame[];
  readonly createdAt: string;
  readonly notes?: string;
}

/** 自由感知跑完后的落盘结果。 */
export interface LiveCapture {
  readonly id: string;
  readonly capture: CaptureRun;
  readonly frames: readonly PulseFrame[];
  /** 沉淀后的新轨道 ID。下次可以直接重放。 */
  readonly settledTrackId?: string;
}

export type { PulseSource };
