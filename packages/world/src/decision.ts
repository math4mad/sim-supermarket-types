/**
 * world/decision.ts —— 决策是一等公民
 *
 * 一旦把 Decision 立起来，市场学、数据科学、Agent 三样东西就都挂在同一个类型上：
 *   市场学：intent + evidence → 定价理论、需求弹性
 *   数据科学：Decision 序列就是行为日志，可分析、可对照
 *   Agent   ：LLM 产出的就是 Decision 对象，而不是一段散文
 *
 * 刻意的设计：**「不行动」也是一种决策**（intent.kind = 'ignore'）。
 * 只记录行动的系统，会系统性地看不见「什么都没做」这个最重要的事实。
 *
 * @packageDocumentation
 */

import type {
  DecisionId,
  Money,
  PulseId,
  Quantity,
  SimTime,
  SkuId,
  SupplierId,
} from '@sim/contracts';
import type { Promotion } from '@sim/commerce';

export type ActorRole = 'store_manager' | 'supplier' | 'shopper' | 'cashier' | 'referee';

/**
 * 行动者。Actor 可以是人、LLM Agent、也可以是规则脚本。
 * 决策质量不取决于它是什么，取决于它留下了什么证据。
 */
export interface Actor {
  readonly id: string;
  readonly role: ActorRole;
  /** 显示名。日志与 UI 用。 */
  readonly name: string;
  /** 风险偏好，0~1。0 = 宁可缺货不压货，1 = 敢囤货。对照实验的自变量。 */
  readonly riskAppetite: number;
  /** 决策节奏：多久看一次世界。 */
  readonly cadence: 'every_event' | 'hourly' | 'daily' | 'weekly';
}

/** 决策意图。每一种都对应一个可执行的动作族。 */
export type Intent =
  | {
      readonly kind: 'restock';
      readonly sku: SkuId;
      readonly quantity: Quantity;
      readonly supplier: SupplierId;
    }
  | {
      readonly kind: 'reprice';
      readonly sku: SkuId;
      readonly newPrice: Money;
      readonly reason: 'supplier_cost' | 'demand' | 'competition' | 'clearance';
    }
  | { readonly kind: 'promote'; readonly promotion: Promotion }
  | { readonly kind: 'staffing'; readonly registers: number }
  | { readonly kind: 'count'; readonly skus: readonly SkuId[] }
  | { readonly kind: 'scrap'; readonly sku: SkuId; readonly quantity: Quantity; readonly reason: 'expired' | 'damaged' }
  | {
      /** 明确决定「不行动」。必须写原因，否则等于没决策。 */
      readonly kind: 'ignore';
      readonly pulseId?: PulseId;
      readonly because: string;
    };

/**
 * 证据引用。
 *
 * 这是单向墙在「决策侧」的第二次落地：EvidenceRef 里根本没有 'news' 这个分支。
 * 店长能引用脉冲、库存预警、KPI、报价、历史销售，但它在类型上就无法引用一条新闻。
 */
export type EvidenceRef =
  | { readonly kind: 'pulse'; readonly pulseId: PulseId }
  | { readonly kind: 'stock_alert'; readonly sku: SkuId; readonly alert: 'low' | 'out' | 'near_expiry' }
  | { readonly kind: 'kpi'; readonly metric: string; readonly window: string; readonly value: number }
  | { readonly kind: 'quote'; readonly supplier: SupplierId; readonly sku: SkuId; readonly unitCost: Money }
  | { readonly kind: 'sales_history'; readonly sku: SkuId; readonly days: number; readonly units: number }
  | { readonly kind: 'price_book'; readonly sku: SkuId; readonly currentPrice: Money }
  | { readonly kind: 'policy'; readonly ruleId: string };

/** 决策想造成的状态变化。它是「意图」，不是「事实」——事实是随后产生的事件。 */
export type StateDelta =
  | { readonly kind: 'inventory'; readonly sku: SkuId; readonly delta: Quantity }
  | { readonly kind: 'price'; readonly sku: SkuId; readonly to: Money }
  | { readonly kind: 'cash'; readonly delta: Money }
  | { readonly kind: 'order'; readonly supplier: SupplierId; readonly sku: SkuId; readonly quantity: Quantity }
  | { readonly kind: 'staffing'; readonly registers: number }
  | { readonly kind: 'promotion'; readonly promotion: Promotion };

/** LLM 决策的审计轨迹。不参与业务计算。 */
export interface DecisionTrace {
  readonly agentId: string;
  readonly modelVersion: string;
  readonly promptHash: string;
  readonly temperature: number;
  readonly tokensIn: number;
  readonly tokensOut: number;
  readonly latencyMs: number;
  /** Agent 考虑过但放弃的方案。分析「为什么没选另一个」的原料。 */
  readonly alternatives?: readonly string[];
}

export interface Decision {
  readonly id: DecisionId;
  readonly at: SimTime;
  readonly actor: string;
  readonly intent: Intent;
  readonly evidence: readonly EvidenceRef[];
  readonly effect: readonly StateDelta[];
  /** 对「我这个判断对不对」的把握，0~1。与影响强度不是一回事。 */
  readonly confidence: number;
  /** 一句话假设，供事后检验：「涨价 5% 不会显著影响销量」。 */
  readonly hypothesis?: string;
  /** 预期生效的滞后。补货受 leadTime 影响，涨价受顾客反应影响。 */
  readonly onset?: { readonly delayMinutes: number; readonly rampMinutes: number };
  readonly _trace?: DecisionTrace;
}

/** 决策日志。与事件日志并列：事件说「发生了什么」，决策说「为什么」。 */
export type DecisionLog = readonly Decision[];

/**
 * 决策质量的事后评估。把「Agent 的自信」变成「可验证的元认知」。
 */
export interface DecisionReview {
  readonly decision: DecisionId;
  readonly reviewedAt: SimTime;
  readonly outcome: 'as_expected' | 'better' | 'worse' | 'unknown';
  /** 实际结果与预期的偏差。用于校准 confidence。 */
  readonly deviation?: number;
  readonly note?: string;
}
