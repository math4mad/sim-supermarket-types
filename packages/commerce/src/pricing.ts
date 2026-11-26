/**
 * commerce/pricing.ts —— 价格是「事实」，不是商品字段
 *
 * 价格随时间变化，所以它必须是一条条带时间戳的记录。好处：
 *   1. 时间序列分析有真数据（价格弹性、促销效果）。
 *   2. 毛利核算能用「当时的成本」，而不是今天的成本。
 *   3. 3D 场景可以回放「那天的价签」。
 *
 * @packageDocumentation
 */

import type {
  Money,
  Quantity,
  Ratio,
  SimTime,
  SkuId,
  SupplierId,
  TimeWindow,
} from '@sim/contracts';

/** 价格变动原因。用于分析「涨价是成本推动还是主动提价」。 */
export type PriceChangeReason =
  | 'initial'
  | 'supplier_cost'
  | 'demand'
  | 'competition'
  | 'promotion'
  | 'clearance'
  | 'manual';

/** 一个价格点。unitPrice 是「每计量单位」价格：散装按 kg，其余按件。 */
export interface PricePoint {
  readonly sku: SkuId;
  readonly at: SimTime;
  readonly unitPrice: Money;
  /** 同一时刻的单位成本。毛利 = (售价 - 成本) × 数量。 */
  readonly unitCost: Money;
  readonly reason: PriceChangeReason;
  /** 若由某次决策引起，指回决策。 */
  readonly decisionId?: string;
}

/** 一个 SKU 的完整价格历史。current 是 history 最后一项的缓存。 */
export interface PriceBook {
  readonly sku: SkuId;
  readonly current: PricePoint;
  readonly history: readonly PricePoint[];
}

/**
 * 供应商报价。
 * 注意它携带 leadTimeDays —— 这是「冲击传导滞后」在超市侧的物理来源之一。
 */
export interface SupplierQuote {
  readonly supplier: SupplierId;
  readonly sku: SkuId;
  readonly unitCost: Money;
  /** 最小起订量。 */
  readonly moq: Quantity;
  readonly leadTimeDays: number;
  readonly valid: TimeWindow;
}

/** 促销的三种基本形状。够用，且每一种都能对应到一个函数。 */
export type PromotionRule =
  | { readonly kind: 'percent_off'; readonly percent: Ratio }
  | { readonly kind: 'bundle'; readonly skus: readonly SkuId[]; readonly bundlePrice: Money }
  | { readonly kind: 'second_half'; readonly sku: SkuId };

export interface Promotion {
  readonly id: string;
  readonly name: string;
  readonly rule: PromotionRule;
  readonly window: TimeWindow;
  /** 是否仅会员。 */
  readonly membersOnly: boolean;
  readonly decisionId?: string;
}
