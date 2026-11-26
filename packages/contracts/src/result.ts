/**
 * contracts/result.ts —— 业务结果与错误码
 *
 * 领域层不抛异常表达「可预期的失败」（库存不足、单据状态非法），
 * 用 Result 让调用方必须显式分支。异常只留给真正的 bug。
 *
 * @packageDocumentation
 */

export type Result<T, E = string> =
  | { readonly ok: true; readonly value: T }
  | { readonly ok: false; readonly error: E };

/** 业务错误码（吸收 _1 的 BizCode，改为字面量联合，便于与 Zod/HTTP 对齐）。 */
export type BizCode =
  | 'ok'
  | 'param_invalid'
  | 'unauthorized'
  | 'forbidden'
  | 'not_found'
  | 'stock_not_enough'
  | 'order_status_invalid'
  | 'duplicate_barcode';

export interface BizError {
  readonly code: BizCode;
  readonly message: string;
}

/** 统一响应包装（仅边界层使用）。 */
export interface ApiResponse<T> {
  readonly code: BizCode;
  readonly message: string;
  readonly data: T;
}

export interface PaginationQuery {
  readonly page: number;
  readonly pageSize: number;
}

export interface Paginated<T> {
  readonly list: readonly T[];
  readonly total: number;
  readonly page: number;
  readonly pageSize: number;
}

export type SortOrder = 'asc' | 'desc';

export interface SortQuery<TField extends string = string> {
  readonly sortBy?: TField;
  readonly sortOrder?: SortOrder;
}
