/**
 * analytics/query.ts —— 只读查询契约
 *
 * 分析层的输入是「维度 + 指标 + 时间窗」，输出是行集。
 * 不暴露 SQL，也不暴露事件流内部结构；换存储不牵动上层。
 *
 * @packageDocumentation
 */

import type { QueryId, TimeWindow } from '@sim/contracts';

export type Dimension =
  | 'sku'
  | 'category'
  | 'store'
  | 'day'
  | 'hour'
  | 'channel'
  | 'member_level'
  | 'payment_method';

export type Metric =
  | 'quantity'
  | 'revenue'
  | 'cost'
  | 'gross_profit'
  | 'order_count'
  | 'visit_count';

export type Aggregate = 'sum' | 'avg' | 'count' | 'min' | 'max' | 'distinct';

export interface QuerySpec {
  readonly id: QueryId;
  readonly window: TimeWindow;
  readonly groupBy: readonly Dimension[];
  readonly metrics: readonly { readonly metric: Metric; readonly aggregate: Aggregate }[];
  /** 过滤条件，形如 { category: ['fresh'] }。 */
  readonly filters?: Readonly<Record<string, readonly string[]>>;
  readonly limit?: number;
}

export interface QueryRow {
  readonly dimensions: Readonly<Record<Dimension, string | undefined>>;
  readonly metrics: Readonly<Partial<Record<Metric, number>>>;
}

export interface QueryResult {
  readonly spec: QuerySpec;
  readonly rows: readonly QueryRow[];
  readonly rowCount: number;
}
