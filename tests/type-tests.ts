/**
 * type-tests.ts —— 用编译器的「报错」来证明约束真的成立
 *
 * 每一条 @ts-expect-error 都是一个必须失败的赋值：
 * 如果哪天它不再报错，tsc 会反过来报「未使用的 expect-error」，
 * 于是约束被悄悄放松这件事会被立刻发现。
 */

import type {
  BusinessPulse,
  Money,
  PulseSource,
  Quantity,
  SaleId,
  SkuId,
  WorldPulse,
} from '@sim/contracts';
import type { EvidenceRef } from '@sim/world';
import type { ToolCall } from '@sim/agents';

declare const rawPulse: WorldPulse;

// ① 墙是名义的：原始脉冲不能直接进超市世界。
// @ts-expect-error WorldPulse 缺少 supermarket 品牌
const _business: BusinessPulse = rawPulse;

declare const business: BusinessPulse;

// ② 即使拿到业务视图，也读不到审计字段。
// @ts-expect-error BusinessPulse 上没有 _provenance
business._provenance;
// @ts-expect-error BusinessPulse 上没有 _source
business._source;

// ③ 店长的证据清单里没有「新闻」这个分支。
// @ts-expect-error EvidenceRef 不含 news
const _newsEvidence: EvidenceRef = { kind: 'news', id: 'news_001' };

// ④ 工具名必须存在于 ToolName，写错名字在编译期失败。
// @ts-expect-error 'drop_table' 不是合法工具
type _BadTool = ToolCall<'drop_table'>;

// ⑤ 品牌类型防止把 SKU 当成订单号。
declare const sku: SkuId;
// @ts-expect-error SkuId 不能赋给 SaleId
const _sale: SaleId = sku;

// ⑥ 金额与数量是不同量纲，不能互相赋值。
declare const money: Money;
// @ts-expect-error Money 不能赋给 Quantity
const _quantity: Quantity = money;

// ⑦ 正向检查：双模式是闭集，合法值可以构造。
const _source: PulseSource = { mode: 'frozen', trackId: 't1', seed: 42 };

void _business;
void _newsEvidence;
void _sale;
void _quantity;
void _source;
