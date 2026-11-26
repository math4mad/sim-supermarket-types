/**
 * contracts/ids.ts —— 全项目共享的「身份」
 *
 * 为什么 ID 要用 brand 而不是裸 string：
 *   把 SkuId 传给需要 SaleId 的函数，是这类系统最常见、编译器最该抓住的错误。
 *   品牌类型在运行时零成本，只在类型层记住这个 string 的来历。
 *
 * @packageDocumentation
 */

/** 品牌类型：运行时无成本，只在类型层留下出处。 */
export type Brand<T, B extends string> = T & { readonly __brand: B };

/** 字符串主键的统一构造方式。 */
export type Id<K extends string> = Brand<string, `${K}Id`>;

// ── 主数据 ────────────────────────────────────────────────
export type StoreId = Id<'store'>;
export type SkuId = Id<'sku'>;
export type SupplierId = Id<'supplier'>;
export type MemberId = Id<'member'>;
export type EmployeeId = Id<'employee'>;
export type ShelfId = Id<'shelf'>;
export type PluCode = Brand<string, 'plu'>;
/** 品类码，如 'fresh.vegetable'、'grain.flour'。用点分层级，天然可做树。 */
export type CategoryCode = Brand<string, 'category'>;

// ── 交易单据 ──────────────────────────────────────────────
export type SaleId = Id<'sale'>;
export type PurchaseId = Id<'purchase'>;
export type ReturnId = Id<'return'>;
export type StockEntryId = Id<'stockEntry'>;
export type CartId = Id<'cart'>;
export type VisitId = Id<'visit'>;

// ── 模拟世界 ──────────────────────────────────────────────
export type EventId = Id<'event'>;
export type DecisionId = Id<'decision'>;
export type ActorId = Id<'actor'>;
export type RunId = Id<'run'>;
export type PulseId = Id<'pulse'>;

// ── 数据世界（越墙时只允许出现 NewsSignalId，绝不允许出现 NewsSignal 本体）──
export type NewsSignalId = Id<'news'>;
export type ReadingId = Id<'reading'>;
export type TrackId = Id<'track'>;
export type CaptureId = Id<'capture'>;

// ── 分析 ──────────────────────────────────────────────────
export type DatasetId = Id<'dataset'>;
export type QueryId = Id<'query'>;
