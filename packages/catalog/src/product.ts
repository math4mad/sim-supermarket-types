/**
 * catalog/product.ts —— 主数据：商品与分类
 *
 * 关键决策：**商品不持有价格和库存**。
 *
 * 草案里的 Product 同时有 purchasePrice / salePrice / stock。这里拆出去，
 * 原因是它们的时间尺度不同：
 *   - 商品名、条码、保质期：几乎不变 → 主数据
 *   - 售价：一周改几次 → 价格事实（commerce/pricing）
 *   - 库存：每分钟变 → 事件流的结果（commerce/stock + world/events）
 *
 * 把它们塞进一个对象，等于让「商品改名」和「卖出一瓶水」争同一个写锁。
 *
 * @packageDocumentation
 */

import type {
  CategoryCode,
  PluCode,
  Quantity,
  RealDate,
  SkuId,
  StoreId,
} from '@sim/contracts';

/** 计量单位。散装商品按重量卖，其余按件卖。 */
export type SellingUnit = 'piece' | 'kg' | 'g' | 'L' | 'ml' | 'pack';

/** 储存条件。影响保质期、损耗率与 3D 场景里的货架区域。 */
export type Storage = 'ambient' | 'chilled' | 'frozen';

export type ProductStatus = 'active' | 'discontinued';

export interface Product {
  readonly sku: SkuId;
  readonly name: string;
  /** 条码。散装商品可能没有，用 PLU 代替。 */
  readonly barcode?: string;
  /** 生鲜 PLU 码。视觉识别秤的最终输出就是它。 */
  readonly plu?: PluCode;
  /** 助记码，收银员搜索用。 */
  readonly mnemonic?: string;
  readonly category: CategoryCode;
  readonly brand?: string;
  /** 规格描述，如 "500ml × 24"。 */
  readonly spec?: string;
  readonly unit: SellingUnit;
  /** 是否散装称重。true 时售价是「每 kg」，不是「每件」。 */
  readonly isWeighed: boolean;
  readonly storage: Storage;
  /** 保质期天数。无保质期商品为 undefined。 */
  readonly shelfLifeDays?: number;
  readonly status: ProductStatus;
  readonly createdAt: RealDate;
  readonly updatedAt: RealDate;
}

/** 分类树。用 parent 指针而非嵌套 children，便于增量更新与数据库存储。 */
export interface Category {
  readonly code: CategoryCode;
  readonly name: string;
  readonly parent: CategoryCode | null;
  /** 同级排序。 */
  readonly sort: number;
}

/**
 * 按门店维度的库存快照 —— 吸收 _3 的多门店维度。
 * 唯一事实来源是库存流水（commerce/stock），这里只是缓存，可随时重算。
 */
export interface ProductStock {
  readonly sku: SkuId;
  readonly store: StoreId;
  readonly quantity: Quantity;
  readonly updatedAt: number;
}

/** 门店经营参数。这些数字决定「世界」的物理法则，不是 UI 配置。 */
export interface StoreProfile {
  readonly id: StoreId;
  readonly name: string;
  /** 营业开始/结束，单位为「当天第几分钟」。 */
  readonly opensAtMinute: number;
  readonly closesAtMinute: number;
  readonly registerCount: number;
  /** 基础客流：每天进店人数。Data World 的需求偏移会乘在它上面。 */
  readonly baselineDailyVisits: number;
  /** 生鲜基础损耗率，0~1。 */
  readonly freshWasteRate: number;
}
