/**
 * analytics/forecast.ts —— 时间序列预测
 *
 * 预测结果必须带「来源模型 + 训练窗口」，否则无法回答
 * 「这个预测是拿什么算出来的」，也无法做模型对照。
 *
 * @packageDocumentation
 */

import type { RealDate, SkuId, TimeWindow } from '@sim/contracts';

export type ForecastMethod = 'moving_average' | 'exponential_smoothing' | 'arima' | 'prophet' | 'custom';

export interface ForecastPoint {
  readonly at: RealDate;
  /** 点预测。 */
  readonly value: number;
  /** 区间下界 / 上界。 */
  readonly lower?: number;
  readonly upper?: number;
}

export interface ForecastModel {
  readonly id: string;
  readonly method: ForecastMethod;
  readonly target: 'demand' | 'revenue' | 'price';
  readonly sku?: SkuId;
  readonly trainWindow: TimeWindow;
  readonly trainedAt: RealDate;
  readonly params?: Readonly<Record<string, number>>;
}

export interface ForecastResult {
  readonly model: ForecastModel;
  readonly horizon: TimeWindow;
  readonly points: readonly ForecastPoint[];
  /** 样本外误差（如 MAPE），用于模型对比。 */
  readonly mape?: number;
}
