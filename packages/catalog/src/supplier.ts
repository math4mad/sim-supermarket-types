/**
 * catalog/supplier.ts —— 供应商
 *
 * 结算方式影响现金流模拟；leadTimeDays 是「冲击传导滞后」在超市侧的物理来源之一：
 * Data World 只给 costPressure，具体多久到货由供应商合同决定。
 *
 * @packageDocumentation
 */

import type { Money, SupplierId } from '@sim/contracts';

export type SettlementType = 'cash' | 'monthly' | 'on_receipt';

export interface Supplier {
  readonly id: SupplierId;
  readonly name: string;
  readonly contact: string;
  readonly phone: string;
  readonly settlement: SettlementType;
  /** 账期天数。cash = 0。 */
  readonly creditDays: number;
  /** 平均供货提前期。补货决策要用，也是 lag 的一部分。 */
  readonly leadTimeDays: number;
  /** 期初应付款（吸收 _1 的 payableBalance）。 */
  readonly payableBalance: Money;
  readonly status: 'active' | 'inactive';
}
