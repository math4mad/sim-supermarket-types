/**
 * world/state.ts —— 超市世界的状态
 *
 * 一条纪律，写在类型里也写在注释里：
 *   WorldState 里绝不出现 weather / war / redSea 这类外部概念。
 *
 * 某个下午你会想「顺手在库存里记个 weather 字段吧，方便分析」。一记，墙就没了。
 * 超市世界从此「知道」了原因，所有关于「信息不对称」的教学价值归零。
 *
 * 世界状态 = 事件流折叠的结果（fold(events)）。字段都是「当前值」，历史在 events 里。
 *
 * @packageDocumentation
 */

import type { Money, Quantity, SimTime, SkuId } from '@sim/contracts';

/** 稀疏的 SKU 映射。缺省 = 0 / 未知，读取时必须处理 undefined。 */
export type SkuMap<T> = Readonly<Partial<Record<SkuId, T>>>;

export interface WorldState {
  /** 当前模拟时间。 */
  readonly time: SimTime;
  /** 第几个营业日，从 0 开始。 */
  readonly day: number;
  /** 现金（含银行）。 */
  readonly cash: Money;
  /** 当前库存。可由 StockLedger 重算校验。 */
  readonly inventory: SkuMap<Quantity>;
  /** 当前售价。 */
  readonly prices: SkuMap<Money>;
  /** 当前单位成本。由最近一次收货的移动加权平均决定。 */
  readonly unitCosts: SkuMap<Money>;
  /** 供应商成本指数：1.0 = 基准，1.15 = 进货贵了 15%。Data World 的脉冲落在它上面。 */
  readonly supplierCostIndex: number;
  /** 分品类需求乘数：1.0 = 正常，0.8 = 客流下降 20%。 */
  readonly demandMultipliers: Readonly<Partial<Record<string, number>>>;
  /** 当前开放的收银台数量。 */
  readonly openRegisters: number;
  /** 口碑，0~1。影响复购与客流。 */
  readonly reputation: number;
  /** 已应用的最后一条事件序号。用于幂等与断点续跑。 */
  readonly lastSeq: number;
}

/** 世界状态的初始值。它是「参数」，不是「数据」：换一组参数就是另一家店。 */
export interface WorldInit {
  readonly storeName: string;
  readonly startingCash: Money;
  readonly startingInventory: SkuMap<Quantity>;
  readonly startingPrices: SkuMap<Money>;
  readonly startingCosts: SkuMap<Money>;
  readonly registerCount: number;
  readonly seed: number;
}

/**
 * 世界快照：用于存档、回放、对比实验。
 * stateHash 让「同一个 seed 跑两次是否一致」变成可断言的事实。
 */
export interface WorldSnapshot {
  readonly runId: string;
  readonly at: SimTime;
  readonly state: WorldState;
  readonly lastEventSeq: number;
  readonly stateHash: string;
}
