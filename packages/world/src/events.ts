/**
 * world/events.ts —— 世界事件（唯一事实来源）
 *
 * 事件溯源：世界不是「一个可变对象」，而是「一串不可变事件」。
 *
 *     state = events.reduce(evolve, initialState)
 *
 * 约定：
 *   - 事件是「已经发生的事实」，用过去式命名。
 *   - 事件不携带「为什么」，只携带「发生了什么」。为什么在 Decision 里。
 *   - 每个事件都有 seq。seq 连续、单调，是回放与幂等的锚点。
 *
 * @packageDocumentation
 */

import type {
  DecisionId,
  EventId,
  Money,
  PulseId,
  PurchaseId,
  Quantity,
  RealDate,
  SaleId,
  SimTime,
  SkuId,
  SupplierId,
  VisitId,
} from '@sim/contracts';
import type {
  GoodsReceipt,
  Promotion,
  PurchaseLine,
  SaleLine,
  StockCount,
} from '@sim/commerce';

/** 所有事件的公共信封。 */
export interface EventBase<K extends string> {
  readonly id: EventId;
  /** 全局单调递增序号，从 0 开始。 */
  readonly seq: number;
  readonly at: SimTime;
  readonly kind: K;
  /** 若由某次决策引起，指回决策。让「决策 → 事件」可追溯。 */
  readonly causedBy?: DecisionId;
}

/** 一个营业日开始。 */
export interface StoreOpened extends EventBase<'store_opened'> {
  readonly day: number;
}

/** 一位顾客 Agent 进店。profileId 指向 agents/consumer 的画像。 */
export interface VisitStarted extends EventBase<'visit_started'> {
  readonly visitId: VisitId;
  readonly profileId: string;
  /** 进店时的需求乘数，来自当时的 WorldState.demandMultipliers。 */
  readonly demandMultiplier: number;
}

/** 顾客离店。purchased=false 就是一次「空手而归」，这是重要的负样本。 */
export interface VisitEnded extends EventBase<'visit_ended'> {
  readonly visitId: VisitId;
  readonly purchased: boolean;
  readonly spend: Money;
  /** 逛了多久。用于分析动线与陈列。 */
  readonly dwellMinutes: number;
}

/** 一笔销售完成。 */
export interface SaleCompleted extends EventBase<'sale_completed'> {
  readonly saleId: SaleId;
  readonly lines: readonly SaleLine[];
  readonly payable: Money;
  readonly cost: Money;
  readonly channel: 'pos' | 'online' | 'mobile' | 'wholesale';
}

/** 一笔退货完成。 */
export interface SaleRefunded extends EventBase<'sale_refunded'> {
  readonly returnId: string;
  readonly saleId: SaleId;
  readonly amount: Money;
  readonly lines: readonly SaleLine[];
}

/** 采购单已下。expectedAt 可以被供应商提前期拉长。 */
export interface PurchasePlaced extends EventBase<'purchase_placed'> {
  readonly purchaseId: PurchaseId;
  readonly supplier: SupplierId;
  readonly lines: readonly PurchaseLine[];
  readonly payable: Money;
  readonly expectedAt: SimTime;
}

/** 到货。一张采购单可以对应多次 GoodsReceived。 */
export interface GoodsReceived extends EventBase<'goods_received'> {
  readonly receipt: GoodsReceipt;
}

/** 改价。from/to 都留下，价格历史才完整。 */
export interface PriceChanged extends EventBase<'price_changed'> {
  readonly sku: SkuId;
  readonly from: Money;
  readonly to: Money;
  readonly reason:
    | 'supplier_cost'
    | 'demand'
    | 'competition'
    | 'promotion'
    | 'clearance'
    | 'manual';
}

/** 盘点完成。差异显式入账，不静默修正。 */
export interface StockCounted extends EventBase<'stock_counted'> {
  readonly count: StockCount;
}

/** 报损。生鲜损耗是超市最大的隐形支出之一。 */
export interface SpoilageRecorded extends EventBase<'spoilage_recorded'> {
  readonly sku: SkuId;
  readonly quantity: Quantity;
  readonly cost: Money;
  readonly reason: 'expired' | 'damaged' | 'quality' | 'unknown';
}

/**
 * 外部脉冲被超市世界「感知」并生效。
 *
 * 只带结算后的标量：costPressure 与 demandShifts。
 * 不带 derivedFrom、不带 Reading、不带任何新闻痕迹。
 * 超市世界可以记下「那天成本涨了 15%」，但不能记下「因为红海」。
 */
export interface PulseApplied extends EventBase<'pulse_applied'> {
  readonly pulseId: PulseId;
  readonly costPressure: number;
  readonly demandShifts: Readonly<Partial<Record<string, number>>>;
  /** 生效时间。= at + onset.delay，允许冲击延后落地。 */
  readonly effectiveAt: SimTime;
}

/**
 * 一次决策被记录。只记录摘要，不记录完整证据链 —— 完整 Decision 存在决策日志里。
 * 事件日志关心「世界变了什么」，不关心「Agent 当时怎么想」。
 */
export interface DecisionRecorded extends EventBase<'decision_recorded'> {
  readonly decisionId: DecisionId;
  readonly actor: string;
  readonly intentKind: string;
  readonly confidence: number;
  /** 一句话说明，便于人读日志。 */
  readonly summary: string;
}

/** 促销开始 / 结束。 */
export interface PromotionStarted extends EventBase<'promotion_started'> {
  readonly promotion: Promotion;
}
export interface PromotionEnded extends EventBase<'promotion_ended'> {
  readonly promotionId: string;
}

/** 收银台数量调整。排队长度、客诉、流失都与它相关。 */
export interface RegistersAdjusted extends EventBase<'registers_adjusted'> {
  readonly from: number;
  readonly to: number;
}

/** 日结。把一天的经营结果固化下来，便于日报与对账。 */
export interface DayClosed extends EventBase<'day_closed'> {
  readonly day: number;
  readonly sales: Money;
  readonly cost: Money;
  readonly grossProfit: Money;
  readonly visits: number;
  readonly cash: Money;
}

/** 模拟开始。run 的元信息放在事件里，回放时不需要额外参数。 */
export interface SimulationStarted extends EventBase<'simulation_started'> {
  readonly runId: string;
  readonly seed: number;
  readonly pulseTrackId?: string;
}

/** 世界事件全集。加新 Agent = 在这里加一个成员，其余代码不动。 */
export type SimEvent =
  | StoreOpened
  | VisitStarted
  | VisitEnded
  | SaleCompleted
  | SaleRefunded
  | PurchasePlaced
  | GoodsReceived
  | PriceChanged
  | StockCounted
  | SpoilageRecorded
  | PulseApplied
  | DecisionRecorded
  | PromotionStarted
  | PromotionEnded
  | RegistersAdjusted
  | DayClosed
  | SimulationStarted;

export type EventKind = SimEvent['kind'];

/** 按 kind 取出事件类型。写 reducer 的 switch 时用得上。 */
export type EventOf<K extends EventKind> = Extract<SimEvent, { kind: K }>;

/** 事件流。只追加，不修改。 */
export type EventLog = readonly SimEvent[];

/**
 * 事件的反序列化形态：吸收 _1 的 SimEventEnvelope。
 * 带发生时刻、记录时刻与审计留痕，便于把同一串事件跨进程回放。
 */
export interface SimEventEnvelope {
  readonly id: EventId;
  /** 事件在流中的位置。 */
  readonly seq: number;
  readonly occurredAt: RealDate;
  readonly event: SimEvent;
  readonly _agentId?: string;
  readonly _modelVersion?: string;
}

export type SimLog = readonly SimEventEnvelope[];
