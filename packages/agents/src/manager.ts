/**
 * agents/manager.ts —— 店长 Agent 的经营策略 · 吸收 _4
 *
 * 四种策略对应四种可对照的经营假设：
 *   costPlus     成本加成（最朴素）
 *   demandBased  需求弹性定价（教学重点）
 *   competitive  跟随竞品
 *   rlBased      强化学习（预留接口，不在此实现）
 *
 * 策略只决定「怎么想」，产出的仍是 world/decision 的 Intent。
 *
 * @packageDocumentation
 */

import type { ActorId, CategoryCode, Ratio, StoreId } from '@sim/contracts';

export type ManagerStrategy =
  | { readonly kind: 'costPlus'; readonly markup: Ratio }
  | {
      readonly kind: 'demandBased';
      readonly elasticity: Readonly<Partial<Record<CategoryCode, number>>>;
    }
  | { readonly kind: 'competitive'; readonly referenceStores: readonly StoreId[] }
  | { readonly kind: 'rlBased'; readonly modelPath: string };

export interface StoreManager {
  readonly id: ActorId;
  readonly store: StoreId;
  readonly strategy: ManagerStrategy;
}
