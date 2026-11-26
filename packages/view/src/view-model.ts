/**
 * view/view-model.ts —— 渲染视图模型 · 吸收 _2
 *
 * 视图模型不持有业务事实，只持有「怎么画」。业务事实从投影层来。
 * 同一批对象，多个视图：商品 → 货位 → 可渲染 mesh。
 *
 * @packageDocumentation
 */

import type { SkuId } from '@sim/contracts';
import type { Vec3 } from '@sim/catalog';

export type SceneEntityKind =
  | 'shelf'
  | 'product'
  | 'register'
  | 'scale'
  | 'customer'
  | 'wall'
  | 'sign';

/** 场景里的一个实体。id 指回领域对象，view 只负责外观。 */
export interface SceneEntity {
  readonly id: string;
  readonly kind: SceneEntityKind;
  /** 领域对象 ID。product 实体指向 SkuId，shelf 实体指向货架 ID。 */
  readonly domainRef?: SkuId | string;
  readonly position: Vec3;
  readonly rotationY: number;
  readonly size: { readonly w: number; readonly h: number; readonly d: number };
  /** 颜色。可由库存水位、促销状态等派生。 */
  readonly color?: string;
  /** 是否可交互（点击弹出商品卡）。 */
  readonly interactive: boolean;
  readonly visible: boolean;
}

/** 相机预设。3D 超市不是自由飞行游戏，是「看数据」的几种固定视角。 */
export type CameraPreset =
  | { readonly kind: 'overview' }
  | { readonly kind: 'aisle'; readonly shelfId: string }
  | { readonly kind: 'checkout' }
  | { readonly kind: 'fresh_zone' }
  | { readonly kind: 'follow'; readonly customerId: string };

/** 库存/销量/损耗热力图。 */
export interface HeatmapLayer {
  readonly metric: 'stock_level' | 'sales_velocity' | 'waste_rate';
  readonly cells: readonly {
    readonly shelfId: string;
    readonly level: 1 | 2 | 3 | 4;
    /** 0~1。0 = 空，1 = 满。 */
    readonly intensity: number;
  }[];
}

/** 拣货路径：线上订单触发后，在 3D 场景里画最短路线。 */
export interface PickRoute {
  readonly orderId: string;
  readonly stops: readonly { readonly sku: SkuId; readonly position: Vec3 }[];
  readonly totalMeters: number;
  readonly estimatedSeconds: number;
}

/** 一个完整的场景描述。渲染器只消费它，不知道业务。 */
export interface StoreScene {
  readonly entities: readonly SceneEntity[];
  readonly heatmap?: HeatmapLayer;
  readonly routes: readonly PickRoute[];
  readonly camera: CameraPreset;
  /** 场景版本号。变化时渲染器才重建，避免每帧 diff 整棵树。 */
  readonly revision: number;
}
