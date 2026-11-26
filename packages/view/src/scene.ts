/**
 * view/scene.ts —— 门店三维布局（业务事实）· 吸收 _1
 *
 * 每个 3D 对象都能对应一个真实实体，不做纯装饰。
 * 这一层描述「东西在哪」，不描述「怎么画」；画法在 view-model.ts。
 *
 * @packageDocumentation
 */

import type { Quantity, RealDate, StoreId } from '@sim/contracts';
import type { Size3D, Vec3 } from '@sim/catalog';

export type AreaType = 'sales_floor' | 'fresh_zone' | 'checkout' | 'warehouse';

export interface Area {
  readonly id: string;
  readonly storeId: StoreId;
  readonly name: string;
  readonly type: AreaType;
  /** 区域在门店坐标系中的原点。 */
  readonly origin: Vec3;
  readonly size: Size3D;
}

export interface ShelfUnit {
  readonly id: string;
  readonly areaId: string;
  /** 货架编号，如 "A-01"。 */
  readonly code: string;
  readonly position: Vec3;
  /** 朝向（绕 Y 轴弧度）。 */
  readonly rotationY: number;
  readonly size: Size3D;
  readonly levelCount: number;
  /** 每层净高（米）。 */
  readonly levelHeight: number;
}

/**
 * 商品在货架上的陈列位置 —— 3D 与业务的唯一连接点。
 * 库存在后仓、陈列在卖场，两者都要有坐标。
 */
export interface ShelfSlot {
  readonly id: string;
  readonly shelfUnitId: string;
  /** 层号，从下往上 1 开始。 */
  readonly level: number;
  readonly slotIndex: number;
  readonly sku: string;
  /** 陈列容量。 */
  readonly capacity: Quantity;
  readonly onDisplayQuantity: Quantity;
  /** 是否黄金视线层（1.2~1.6m），用于陈列优化。 */
  readonly isGoldenZone: boolean;
  readonly position: Vec3;
}

/** 门店三维布局：一次请求返回，前端用 Three.js 渲染。 */
export interface StoreSceneLayout {
  readonly storeId: StoreId;
  readonly size: Size3D;
  readonly areas: readonly Area[];
  readonly shelfUnits: readonly ShelfUnit[];
  readonly slots: readonly ShelfSlot[];
  readonly updatedAt: RealDate;
}

export type StockLevel = 'out_of_stock' | 'low' | 'normal' | 'overstock';

/** 货架热力点：颜色深浅由 intensity 插值。 */
export interface ShelfHeatPoint {
  readonly slotId: string;
  readonly sku: string;
  readonly stockLevel: StockLevel;
  /** 0~1 */
  readonly intensity: number;
}

/** 店内动线热力，来自定位/摄像头/传感器。 */
export interface TrafficHeatmap {
  readonly storeId: StoreId;
  readonly startTime: RealDate;
  readonly endTime: RealDate;
  readonly points: readonly {
    readonly position: Vec3;
    readonly visits: number;
    readonly avgDwellSeconds: number;
  }[];
}
