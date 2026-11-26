/**
 * catalog/geometry.ts —— 空间基元
 *
 * 3D 视图与货位管理共用的最小几何类型。放在 catalog 而不是 view，
 * 是因为「货架在哪、商品摆哪」是业务事实，不是画法。
 *
 * @packageDocumentation
 */

/** 三维坐标（单位：米，Y 轴向上）。 */
export interface Vec3 {
  readonly x: number;
  readonly y: number;
  readonly z: number;
}

export interface Size3D {
  readonly width: number;
  readonly height: number;
  readonly depth: number;
}
