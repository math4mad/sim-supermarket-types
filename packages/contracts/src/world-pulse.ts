/**
 * contracts/world-pulse.ts —— 「单向墙」
 *
 * Data World 与 Supermarket World 的唯一接口。它必须保持极窄：
 * 窄到可以一眼看完，窄到没有藏因果的余地。
 *
 * 两条纪律，用类型而不是注释来守：
 *
 * 1. 超市世界只接收 `BusinessPulse`（去掉所有 `_` 审计字段后的类型）。
 *    决策函数签名写成 (pulse: BusinessPulse) => Decision，
 *    于是「读审计字段做决策」在编译期就写不出来。
 *
 * 2. 超市世界可以持有 NewsSignalId（溯源用），但永远不能 import NewsSignal。
 *    这条由包边界守：@sim/world 的依赖里没有 @sim/dataworld。
 *
 * @packageDocumentation
 */

import type { CategoryCode, NewsSignalId, PulseId } from './ids.js';
import type { Onset, SimTime } from './time.js';

/**
 * 脉冲来源模式。开关在 Data World 一侧，超市世界完全无感。
 * frozen：预录轨迹，固定 seed，逐帧可重复 → 教学、对照实验。
 * live  ：自由感知，跑完落盘成 captureId → 真演化、真突发。
 */
export type PulseSource =
  | { readonly mode: 'frozen'; readonly trackId: string; readonly seed: number }
  | { readonly mode: 'live'; readonly captureId: string };

/**
 * 审计留痕。只写不读（分析期可读，决策期禁止）。
 * 让「一条新闻 → 一个脉冲 → 一次涨价」可追溯，但它们是给审计员看的，不是给店长看的。
 */
export interface PulseProvenance {
  /** 这个数是 LLM 直接给的，还是只给了方向、由 Resolver 换算的。 */
  readonly magnitudeKind: 'explicit' | 'directional';
  /** 若为 directional，用了哪一版换算规则。 */
  readonly resolverVersion?: string;
  readonly agentId: string;
  readonly modelVersion: string;
  /** 指回 Reading：能审计到「哪一句话、哪一次判断」。 */
  readonly readingIds: readonly string[];
  /** Agent 自己写的一句话总结，便于人复核。 */
  readonly summary?: string;
}

/**
 * 越过墙的唯一载荷。
 *
 * 注意这里没有任何「天气 / 战争 / 红海」字段。
 * 超市世界看到的是结算后的标量，不是原因；因果链只存在于 Data World 内部。
 */
export interface WorldPulse {
  readonly id: PulseId;
  readonly at: SimTime;

  /** 溯源：这条脉冲由哪几条新闻解读而来。超市世界可存 ID，但不能反查内容。 */
  readonly derivedFrom: readonly NewsSignalId[];

  /**
   * 供应商成本压力。带符号的相对变化，建议范围 -1 ~ +1。
   *   0.15 ≈ 进货成本整体上浮 15%
   * 它已过 Resolver 结算，是「这家超市的进货篮子」感受到的压力，不是全球运价指数。
   */
  readonly costPressure: number;

  /**
   * 分品类需求偏移。带符号的相对变化。
   * 只列受影响的品类；未列出的品类视为 0。用 Partial 是刻意的：
   * 现实里从来不是所有品类一起动。
   */
  readonly demandShifts: Readonly<Partial<Record<CategoryCode, number>>>;

  /** Agent 对本次判断的整体自信度，0~1。与影响强度是两件事。 */
  readonly confidence: number;

  /** 传导形状。缺失表示「立即、瞬时」，调用方必须显式处理。 */
  readonly onset?: Onset;

  // ── 审计留痕区：禁止进入特征集，禁止参与决策 ──────────────
  readonly _provenance?: PulseProvenance;
  readonly _source?: PulseSource;
}

/**
 * 超市世界唯一允许消费的脉冲视图。
 *
 * 这是一个纯类型层的「栅栏」：
 * 1. 它里面根本不存在 `_provenance` / `_source`，所以读不到。
 * 2. 它带一个名义品牌，原始 WorldPulse 不能直接传给决策函数，
 *    必须先经过 toBusinessPulse 适配器。
 * 第二条比第一条更强：跨墙变成代码里一个显式、可 review 的动作，而不是顺手的赋值。
 */
declare const businessPulseBrand: unique symbol;

export type BusinessPulse = Omit<WorldPulse, '_provenance' | '_source'> & {
  readonly [businessPulseBrand]: 'supermarket-world-only';
};

/** 领域层实现这个接口，而不是自己写一个「顺便读一下 _source」的函数。 */
export interface PulseConsumer {
  readonly onPulse: (pulse: BusinessPulse) => void;
}

/** 只有边界适配器可以做这个降级，它必须是显式的一行代码。 */
export type ToBusinessPulse = (pulse: WorldPulse) => BusinessPulse;
