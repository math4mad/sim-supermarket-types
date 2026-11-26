/**
 * agents/tools.ts —— Agent 工具契约
 *
 * 每个工具都对应超市里一项真实可查的能力。工具名是闭集：
 * 写错名字在编译期失败，而不是运行时 500。
 *
 * @packageDocumentation
 */

export type ToolName =
  | 'search_product'
  | 'check_stock'
  | 'check_price'
  | 'check_expiry'
  | 'check_member_points'
  | 'check_order_status'
  | 'find_substitute'
  | 'check_delivery_range'
  | 'create_order'
  | 'transfer_to_human';

/** 告诉模型有哪些能力可用。 */
export interface ToolDefinition<Name extends ToolName = ToolName> {
  readonly name: Name;
  readonly description: string;
  /** JSON Schema 形式的参数定义。 */
  readonly parameters: Record<string, unknown>;
  /** 是否需要写权限（如 create_order）。 */
  readonly requiresPermission: boolean;
}

export interface ToolCall<Name extends ToolName = ToolName> {
  readonly id: string;
  readonly name: Name;
  /** 模型生成的原始参数，可能不完全合法，需校验。 */
  readonly arguments: Record<string, unknown>;
}

export interface ToolResult<Name extends ToolName = ToolName> {
  readonly toolCallId: string;
  readonly name: Name;
  readonly success: boolean;
  /** 结构化结果，回填给模型作为上下文。 */
  readonly result?: unknown;
  readonly error?: string;
  readonly latencyMs: number;
}
