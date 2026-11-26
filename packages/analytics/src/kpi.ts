/**
 * analytics/kpi.ts —— 指标定义与采样
 *
 * KPI 是可版本化的口径，不是散落在代码里的数字：改口径 = 新增一个版本，
 * 历史报表才能解释「为什么昨天的毛利率和今天不一样」。
 *
 * @packageDocumentation
 */

import type { RealDate, TimeWindow } from '@sim/contracts';

export type KpiId =
  | 'revenue'
  | 'gross_margin'
  | 'basket_size'
  | 'conversion_rate'
  | 'stockout_rate'
  | 'waste_rate'
  | 'turnover'
  | 'customer_satisfaction';

export interface KpiDefinition {
  readonly id: KpiId;
  readonly name: string;
  /** 口径版本。改定义必须升版本，不允许静默改。 */
  readonly version: string;
  readonly unit: 'currency' | 'count' | 'percent' | 'ratio';
  /** 人类可读的计算说明。 */
  readonly formula: string;
}

export interface KpiSample {
  readonly kpi: KpiId;
  readonly version: string;
  readonly window: TimeWindow;
  readonly value: number;
  readonly sampleCount: number;
}

export interface KpiTrend {
  readonly kpi: KpiId;
  readonly points: readonly { readonly at: RealDate; readonly value: number }[];
}
