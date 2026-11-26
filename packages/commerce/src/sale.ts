/**
 * commerce/sale.ts —— 销售单
 *
 * 销售明细必须做「快照」：商品名、条码、单位、售价、成本，全部冗余存一份。
 * 理由：商品改名、改价、下架之后，历史单据不能跟着变。这不是反范式，是审计要求。
 *
 * @packageDocumentation
 */

import type {
  MemberId,
  Money,
  Quantity,
  Ratio,
  SaleId,
  SimTime,
  SkuId,
} from '@sim/contracts';
import type { SellingUnit } from '@sim/catalog';
import type { Promotion } from './pricing.js';

export type SaleChannel = 'pos' | 'online' | 'mobile' | 'wholesale';

export type PaymentMethod =
  | 'cash'
  | 'wechat'
  | 'alipay'
  | 'bank_card'
  | 'member_balance'
  | 'credit';

export interface Payment {
  readonly method: PaymentMethod;
  readonly amount: Money;
  readonly transactionNo?: string;
  readonly paidAt: SimTime;
}

export type SaleStatus =
  | 'pending'
  | 'paid'
  | 'partially_refunded'
  | 'refunded'
  | 'cancelled';

/** 销售明细。所有商品相关字段都是下单时刻的快照。 */
export interface SaleLine {
  readonly sku: SkuId;
  readonly productName: string;
  readonly barcode?: string;
  readonly unit: SellingUnit;
  readonly quantity: Quantity;
  /** 单件（或每 kg）售价。 */
  readonly unitPrice: Money;
  /** 单件成本，用于毛利核算。 */
  readonly unitCost: Money;
  readonly discount: Money;
  /** 行金额 = quantity × unitPrice - discount。 */
  readonly amount: Money;
}

export interface SaleOrder {
  readonly id: SaleId;
  readonly saleNo: string;
  readonly at: SimTime;
  readonly channel: SaleChannel;
  readonly status: SaleStatus;
  /** 散客为 undefined。 */
  readonly memberId?: MemberId;
  readonly lines: readonly SaleLine[];
  readonly promotions: readonly Promotion[];
  readonly subtotal: Money;
  readonly discount: Money;
  readonly payable: Money;
  readonly payments: readonly Payment[];
  readonly change?: Money;
  /** 毛利 = 实收 - 成本。 */
  readonly grossProfit: Money;
  readonly cashierId?: string;
  /** 由哪个顾客 Agent 的哪次到店产生。用于把行为链闭合。 */
  readonly visitId?: string;
}

export interface SaleReturn {
  readonly id: string;
  readonly returnNo: string;
  readonly originalSale: SaleId;
  readonly at: SimTime;
  readonly lines: readonly SaleLine[];
  readonly refundAmount: Money;
  readonly refundMethod: PaymentMethod;
  readonly reason?: string;
}

/** 一次结算的汇总，用于收银小票与日报。 */
export interface Receipt {
  readonly sale: SaleId;
  readonly lines: readonly {
    readonly name: string;
    readonly quantity: Quantity;
    readonly unitPrice: Money;
    readonly amount: Money;
  }[];
  readonly subtotal: Money;
  readonly discount: Money;
  readonly payable: Money;
  /** 会员折扣率，展示用。 */
  readonly memberRate?: Ratio;
}
