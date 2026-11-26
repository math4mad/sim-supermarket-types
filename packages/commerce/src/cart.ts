/**
 * commerce/cart.ts —— 购物车与购物行为事件流
 *
 * 购物车是「尚未发生的事实」，也是数据科学的金矿：加购、移除、弃购、停留
 * 都是行为信号，而销售单只记录「最后买了什么」。
 *
 * 把购物车建成事件流而不是可变对象：Cart 是 CartEvent[] 的折叠结果，
 * 这样「用户在第 3 分钟删掉了酸奶」这种信息不会丢。
 *
 * @packageDocumentation
 */

import type {
  CartId,
  Grams,
  Money,
  Quantity,
  SimTime,
  SkuId,
  VisitId,
} from '@sim/contracts';

/** 购物车行。priceAtAdd 是快照：加购后改价不影响这一行，直到结算。 */
export interface CartLine {
  readonly sku: SkuId;
  readonly quantity: Quantity;
  /** 散装商品的称重值。非散装为 undefined。 */
  readonly weighedGrams?: Grams;
  readonly priceAtAdd: Money;
  readonly addedAt: SimTime;
  /** 是否由推荐/促销带入。用于评估推荐系统。 */
  readonly source: 'scan' | 'search' | 'recommendation' | 'promotion';
}

export type CartStatus = 'open' | 'checked_out' | 'abandoned';

/** 购物车事件。所有字段都是「发生了什么」，不是「现在是什么」。 */
export type CartEvent =
  | { readonly kind: 'cart_opened'; readonly at: SimTime; readonly cartId: CartId; readonly visitId: VisitId }
  | { readonly kind: 'item_added'; readonly at: SimTime; readonly cartId: CartId; readonly line: CartLine }
  | { readonly kind: 'item_removed'; readonly at: SimTime; readonly cartId: CartId; readonly sku: SkuId; readonly quantity: Quantity }
  | { readonly kind: 'quantity_changed'; readonly at: SimTime; readonly cartId: CartId; readonly sku: SkuId; readonly from: Quantity; readonly to: Quantity }
  | { readonly kind: 'line_viewed'; readonly at: SimTime; readonly cartId: CartId; readonly sku: SkuId; readonly dwellMs: number }
  | { readonly kind: 'checkout_started'; readonly at: SimTime; readonly cartId: CartId }
  | { readonly kind: 'cart_abandoned'; readonly at: SimTime; readonly cartId: CartId; readonly reason: 'timeout' | 'left_store' | 'price_shock' };

/** 购物车的折叠结果。 */
export interface Cart {
  readonly id: CartId;
  readonly visitId: VisitId;
  readonly status: CartStatus;
  readonly lines: readonly CartLine[];
  readonly openedAt: SimTime;
  readonly closedAt?: SimTime;
}

/** 结算金额的分解。每一步都能在 UI 上单独解释，也都能单独被分析。 */
export interface CartTotals {
  /** 商品原价合计。 */
  readonly subtotal: Money;
  /** 促销折扣。 */
  readonly promotionDiscount: Money;
  /** 会员折扣。 */
  readonly memberDiscount: Money;
  /** 应付。 */
  readonly payable: Money;
  /** 成本合计，用于毛利。 */
  readonly cost: Money;
}
