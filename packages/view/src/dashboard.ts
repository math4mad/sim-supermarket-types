/**
 * view/dashboard.ts —— Boss / Manager 看板的视图契约
 *
 * 看板只消费分析层的投影，不直接读事件流；这样换图表库不会牵动业务。
 *
 * @packageDocumentation
 */

import type { Money, RealDate } from '@sim/contracts';

export type DashboardScope = 'boss' | 'manager';

/** 一条时间序列点。 */
export interface TimeSeriesPoint {
  readonly at: RealDate;
  readonly value: number;
}

export interface KpiTile {
  readonly id: string;
  readonly label: string;
  readonly value: number;
  /** 与上一周期相比的变化率，可为负。 */
  readonly deltaRatio?: number;
  readonly unit?: 'currency' | 'count' | 'percent';
}

export type ChartKind = 'line' | 'bar' | 'pie' | 'heatmap';

export interface ChartSpec {
  readonly id: string;
  readonly title: string;
  readonly kind: ChartKind;
  readonly series: readonly {
    readonly name: string;
    readonly points: readonly TimeSeriesPoint[];
  }[];
}

export interface DashboardView {
  readonly scope: DashboardScope;
  readonly generatedAt: RealDate;
  readonly kpis: readonly KpiTile[];
  readonly charts: readonly ChartSpec[];
  /** 当日销售额，便于首屏直接展示。 */
  readonly todayRevenue?: Money;
}
