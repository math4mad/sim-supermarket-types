/**
 * commerce/member.ts —— 会员
 *
 * 会员是「顾客 Agent 在超市侧的投影」：真实顾客行为由 agents/consumer 生成，
 * 这里只存超市知道的那部分。
 *
 * @packageDocumentation
 */

import type { MemberId, Money, RealDate, SimTime } from '@sim/contracts';

export type MemberLevel = 'normal' | 'silver' | 'gold' | 'diamond';

export interface Member {
  readonly id: MemberId;
  readonly name: string;
  readonly phone?: string;
  readonly memberNo: string;
  readonly level: MemberLevel;
  readonly points: number;
  /** 储值余额。 */
  readonly balance: Money;
  readonly joinedAt: RealDate;
}

/** 积分/储值变动。与库存流水同理：只追加。 */
export type LoyaltyEntry =
  | { readonly kind: 'points_earned'; readonly at: SimTime; readonly points: number; readonly saleId: string }
  | { readonly kind: 'points_redeemed'; readonly at: SimTime; readonly points: number; readonly saleId: string }
  | { readonly kind: 'balance_topup'; readonly at: SimTime; readonly amount: Money }
  | { readonly kind: 'balance_spent'; readonly at: SimTime; readonly amount: Money; readonly saleId: string };
