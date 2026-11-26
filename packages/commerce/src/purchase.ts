/**
 * commerce/purchase.ts —— 采购单与收货
 *
 * 采购单是「意图」，收货单是「事实」。把两者分开，
 * 才能表达真实世界里最常见的状态：部分收货。
 *
 * 状态机（非法转移由领域层拒绝）：
 *   draft → submitted → approved → partially_received → received
 *      ↘ cancelled
 *
 * @packageDocumentation
 */

import type {
  Money,
  PurchaseId,
  Quantity,
  SimTime,
  SkuId,
  SupplierId,
} from '@sim/contracts';

export type PurchaseStatus =
  | 'draft'
  | 'submitted'
  | 'approved'
  | 'partially_received'
  | 'received'
  | 'cancelled';

export interface PurchaseLine {
  readonly sku: SkuId;
  readonly productName: string;
  readonly orderedQuantity: Quantity;
  readonly receivedQuantity: Quantity;
  /** 采购单价。与售价分开，毛利才有意义。 */
  readonly unitCost: Money;
  readonly amount: Money;
  /** 批次与效期。生鲜必须填。 */
  readonly productionDate?: string;
  readonly expiryDate?: string;
}

export interface PurchaseOrder {
  readonly id: PurchaseId;
  readonly orderNo: string;
  readonly supplier: SupplierId;
  readonly status: PurchaseStatus;
  readonly lines: readonly PurchaseLine[];
  readonly total: Money;
  readonly discount: Money;
  readonly payable: Money;
  readonly paid: Money;
  readonly createdAt: SimTime;
  /** 预计到货。= 下单时间 + 供应商 leadTime，可被 Data World 的扰动拉长。 */
  readonly expectedAt: SimTime;
  readonly receivedAt?: SimTime;
  /** 发起这次采购的决策。 */
  readonly decisionId?: string;
}

/**
 * 一次收货。一张采购单可以对应多次收货（部分到货）。
 * 收货是库存流水的来源，也是「账实一致」的起点。
 */
export interface GoodsReceipt {
  readonly id: string;
  readonly purchase: PurchaseId;
  readonly at: SimTime;
  readonly lines: readonly {
    readonly sku: SkuId;
    readonly quantity: Quantity;
    readonly unitCost: Money;
    readonly batchNo: string;
    readonly expiryDate?: string;
  }[];
  readonly operatorId?: string;
}
