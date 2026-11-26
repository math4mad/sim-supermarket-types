/**
 * contracts/time.ts —— 时间与「传导滞后」
 *
 * SimTime 用「自模拟纪元起的整数分钟」：
 *   比「第 N 天」细，能表达营业时段与排队；比 Date 干净，可 1000 倍速跑；
 *   比毫秒粗，人脑能算（1 天 = 1440）。
 *
 * Onset 是本项目最重要的发现之一：冲击不是瞬时传导的。
 *   运价涨 → 供应商报价涨 → 进货成本涨 → 售价调整 → 顾客反应，每一棒都有延迟。
 *   没有 lag 字段，模型永远比现实早反应。所以它被提升为跨墙的一等公民。
 *
 * @packageDocumentation
 */

import type { Brand } from './ids.js';

/** 模拟时间：自模拟纪元起的整数分钟。1 天 = 1440。 */
export type SimTime = Brand<number, 'sim-minute'>;

/** 模拟日序号（第几天）。仅用于展示与分组，不参与计算。 */
export type SimDay = Brand<number, 'sim-day'>;

/** 真实世界时间：ISO 8601 字符串，如 "2026-11-26T09:30:00+08:00"。 */
export type RealDate = string;

/** 时长，单位分钟。与 SimTime 区分：一个是「点」，一个是「长度」。 */
export type DurationMinutes = Brand<number, 'duration-minute'>;

/**
 * 冲击的传导形状。
 *
 *   magnitude
 *      │        ┌──────── 峰值
 *      │       ╱
 *      │      ╱
 *      └─────┴──────────────► 时间
 *        delay   ramp
 */
export interface Onset {
  readonly delayMinutes: number;
  readonly rampMinutes: number;
}

/** 一个左闭右开的时间窗。分析查询的统一入参。 */
export interface TimeWindow {
  readonly from: SimTime;
  readonly to: SimTime;
}

/** 时间聚合粒度。 */
export type Granularity = 'hour' | 'day' | 'week' | 'month';
