/**
 * agents/service.ts —— LLM 在线客服 · 吸收 _1
 *
 * 设计原则：决策机制 = 意图识别 + 工具选择 + 结果整合。
 * 工具定义来自 tools.ts，保证客服与系统能力同源。
 *
 * @packageDocumentation
 */

import type { RealDate } from '@sim/contracts';
import type { ToolCall, ToolResult } from './tools.js';

export type AgentChannel = 'web' | 'app' | 'wechat_mini' | 'pos';

export interface AgentSession {
  readonly id: string;
  readonly customerId?: string;
  readonly deviceId?: string;
  readonly channel: AgentChannel;
  readonly startedAt: RealDate;
  readonly endedAt?: RealDate;
  /** 是否已转人工。 */
  readonly escalatedToHuman: boolean;
  /** LLM 生成的会话摘要。 */
  readonly summary?: string;
}

export type AgentMessageRole = 'user' | 'assistant' | 'system' | 'tool';

export interface AgentMessage {
  readonly id: string;
  readonly sessionId: string;
  readonly role: AgentMessageRole;
  readonly content: string;
  readonly toolCalls?: readonly ToolCall[];
  readonly toolCallId?: string;
  readonly relatedProductIds?: readonly string[];
  readonly createdAt: RealDate;
}

export type AgentIntent =
  | 'product_inquiry'
  | 'stock_inquiry'
  | 'freshness_inquiry'
  | 'order_inquiry'
  | 'member_inquiry'
  | 'delivery_inquiry'
  | 'complaint'
  | 'after_sales'
  | 'chitchat'
  | 'unknown';

/** 一次完整的「思考 - 行动」循环。 */
export interface AgentDecisionTrace {
  readonly id: string;
  readonly sessionId: string;
  readonly triggerMessageId: string;
  readonly intent: AgentIntent;
  readonly intentConfidence: number;
  readonly toolCalls: readonly ToolCall[];
  readonly toolResults: readonly ToolResult[];
  readonly replyMessageId?: string;
  readonly latencyMs: number;
  /** 成本监控。 */
  readonly tokenUsage?: { readonly prompt: number; readonly completion: number; readonly total: number };
  readonly escalated: boolean;
  readonly createdAt: RealDate;
}

/** 客服质量评估：对 Agent 效果的量化。 */
export interface AgentQualityMetrics {
  readonly date: RealDate;
  readonly totalSessions: number;
  readonly avgTurns: number;
  /** 一次解决率（未转人工）。 */
  readonly resolutionRate: number;
  readonly escalationRate: number;
  readonly avgResponseLatencyMs: number;
  readonly intentDistribution: readonly { readonly intent: AgentIntent; readonly count: number }[];
  readonly satisfactionScore?: number;
}
