/**
 * commerce/stock.ts —— 库存：流水是唯一事实来源
 *
 * 这是整个系统最硬的一条不变量：
 *
 *     库存 = 流水之和
 *
 * 当前库存只是缓存，随时可以用流水重算校验。
 * 每条流水都带 before / after，对账时能定位「哪一笔开始错的」。
 *
 * @packageDocumentation
 */

import type {
  Grams,
  Money,
  Quantity,
  RealDate,
  SimTime,
  SkuId,
  StockEntryId,
  StoreId,
} from '@sim/contracts';

/** 库存变动类型。每一种都必须能追到一张业务单据。 */
export type StockMoveKind =
  | 'purchase_in'
  | 'sale_out'
  | 'purchase_return_out'
  | 'sale_return_in'
  | 'transfer_in'
  | 'transfer_out'
  | 'count_adjust'
  | 'spoilage'
  | 'sample';

/** 关联单据类型。与 kind 配合，保证「任何库存变化都能追到业务单据」。 */
export type StockRefKind =
  | 'purchase'
  | 'sale'
  | 'return'
  | 'count'
  | 'transfer'
  | 'promotion';

/** 不可变库存流水。只追加，不修改，不删除。 */
export interface StockLedgerEntry {
  readonly id: StockEntryId;
  readonly at: SimTime;
  readonly store: StoreId;
  readonly sku: SkuId;
  readonly kind: StockMoveKind;
  /** 正数入库，负数出库。 */
  readonly delta: Quantity;
  readonly before: Quantity;
  readonly after: Quantity;
  readonly refKind: StockRefKind;
  readonly refId: string;
  readonly refNo: string;
  /** 变动时的单位成本，用于移动加权平均。 */
  readonly unitCost: Money;
  readonly operatorId?: string;
  readonly remark?: string;
}

/** 当前库存快照。它必须能由流水重算出来；对不上就是 bug。 */
export interface StockSnapshot {
  readonly store: StoreId;
  readonly sku: SkuId;
  readonly onHand: Quantity;
  /** 已下单未到货。用于避免重复补货。 */
  readonly onOrder: Quantity;
  /** 货架上可售（区别于后仓）。 */
  readonly onShelf: Quantity;
  readonly updatedAt: SimTime;
}

/** 批次库存。生鲜必须按批次管理，否则无法做临期预警与先进先出。 */
export interface StockBatch {
  readonly id: string;
  readonly sku: SkuId;
  readonly store: StoreId;
  readonly batchNo: string;
  readonly quantity: Quantity;
  readonly productionDate?: RealDate;
  readonly expiryDate?: RealDate;
  readonly unitCost: Money;
  readonly receivedAt: SimTime;
}

export type StockAlertKind = 'low' | 'out' | 'near_expiry' | 'expired' | 'overstock';

/** 库存预警。它是「证据」的一种，会被店长 Agent 读取。 */
export interface StockAlert {
  readonly sku: SkuId;
  readonly productName: string;
  readonly kind: StockAlertKind;
  readonly onHand: Quantity;
  readonly threshold: Quantity;
  readonly at: SimTime;
}

/** 盘点单。盘点差异是「账实不符」的显式记录，不是静默修正。 */
export interface StockCount {
  readonly id: string;
  readonly countNo: string;
  readonly at: SimTime;
  readonly lines: readonly {
    readonly sku: SkuId;
    readonly book: Quantity;
    readonly actual: Quantity;
    /** actual - book。 */
    readonly diff: Quantity;
    readonly diffCost: Money;
    readonly remark?: string;
  }[];
  readonly status: 'draft' | 'counting' | 'finished';
  readonly finishedAt?: SimTime;
}

/** 称重台读数。散装商品从「克」进入系统的唯一入口。 */
export interface WeighReading {
  readonly sku: SkuId;
  readonly grams: Grams;
  readonly at: SimTime;
  readonly scaleId: string;
}
