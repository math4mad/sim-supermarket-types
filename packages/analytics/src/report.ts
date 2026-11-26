/**
 * analytics/report.ts —— 报表（数据科学的入口）· 吸收 _1
 *
 * @packageDocumentation
 */

import type { Money, Quantity, RealDate, SkuId, StoreId } from '@sim/contracts';

export interface SalesSummary {
  readonly date: RealDate;
  readonly orderCount: number;
  readonly saleAmount: Money;
  readonly costAmount: Money;
  readonly grossProfit: Money;
  /** grossProfit / saleAmount */
  readonly grossProfitRate: number;
  readonly refundAmount: Money;
}

export interface ProductSalesRank {
  readonly sku: SkuId;
  readonly productName: string;
  readonly quantity: Quantity;
  readonly amount: Money;
  readonly grossProfit: Money;
  readonly rank: number;
}

export interface StockSummary {
  readonly sku: SkuId;
  readonly productName: string;
  readonly storeId: StoreId;
  readonly stock: Quantity;
  /** 库存成本 = 数量 × 成本价。 */
  readonly stockValue: Money;
}

/** 库存周转率 = 期间销售量 / 平均库存量。 */
export interface TurnoverMetric {
  readonly sku: SkuId;
  readonly periodStart: RealDate;
  readonly periodEnd: RealDate;
  readonly soldQuantity: Quantity;
  readonly avgStock: Quantity;
  readonly turnoverRate: number;
}
