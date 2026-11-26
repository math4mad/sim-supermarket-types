/**
 * world/sim-step.ts —— 一次模拟步（吸收 _4 的 SimulationStep）
 *
 * 把「脉冲 → 决策 → 事件 → 新状态」打包成一个可存档、可 diff 的单元。
 * 注意 pulse 的类型是 BusinessPulse：审计字段在这一步之前已被切掉。
 *
 * @packageDocumentation
 */

import type { BusinessPulse, SimTime } from '@sim/contracts';
import type { Decision } from './decision.js';
import type { SimEvent } from './events.js';
import type { WorldState } from './state.js';

export interface SimulationStep {
  readonly at: SimTime;
  readonly pulse: BusinessPulse;
  readonly decisions: readonly Decision[];
  readonly events: readonly SimEvent[];
  readonly nextState: WorldState;
}

/** 一次完整运行的元信息。 */
export interface SimulationRun {
  readonly runId: string;
  readonly seed: number;
  readonly startedAt: SimTime;
  readonly finishedAt?: SimTime;
  readonly steps: readonly SimulationStep[];
}
