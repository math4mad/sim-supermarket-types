/**
 * vision/recognition.ts —— AI 视觉识别（打价签的秤）· 吸收 _1
 *
 * 对齐真实产品链路：抓拍 → 识别(品类+置信度) → 高置信自动出价
 * / 低置信人工确认 → 打印价签。错例回流是这一层的核心资产。
 *
 * @packageDocumentation
 */

import type { Money, Quantity, RealDate, SkuId, StoreId } from '@sim/contracts';

export interface ScaleDevice {
  readonly id: string;
  readonly storeId: StoreId;
  readonly code: string;
  /** 所在区域（生鲜区）。 */
  readonly areaId: string;
  readonly model: string;
  readonly cameraOnline: boolean;
  /** 支持的识别品类数。 */
  readonly supportedSkuCount: number;
  readonly lastHeartbeatAt?: RealDate;
}

export interface RecognitionCandidate {
  readonly sku: SkuId;
  readonly productName: string;
  /** 0~1 */
  readonly confidence: number;
  readonly thumbnailUrl?: string;
}

export type RecognitionStatus = 'success' | 'need_confirm' | 'failed' | 'manual_entry';

/** 一次称重识别记录。 */
export interface RecognitionRecord {
  readonly id: string;
  readonly deviceId: string;
  readonly imageUrl: string;
  readonly status: RecognitionStatus;
  readonly candidates: readonly RecognitionCandidate[];
  readonly confirmedSku?: SkuId;
  readonly confirmedConfidence?: number;
  /** 候选 ≠ 最终选择 → 错例，自动回流为训练样本。 */
  readonly correctedByHuman: boolean;
  /** 原始选择，用于错例回流。 */
  readonly suggestedSku?: SkuId;
  readonly latencyMs: number;
  /** 环境光强度 0~100，用于分析光照对识别的影响。 */
  readonly ambientLight?: number;
  readonly operatorId?: string;
  readonly createdAt: RealDate;
}

export interface WeighRecord {
  readonly id: string;
  readonly deviceId: string;
  readonly recognitionId: string;
  readonly sku: SkuId;
  /** 毛重 kg。 */
  readonly grossWeight: Quantity;
  readonly tareWeight: Quantity;
  /** 净重 = gross - tare。 */
  readonly netWeight: Quantity;
  readonly unitPrice: Money;
  readonly priceMode: 'by_weight' | 'by_piece' | 'by_pack';
  readonly totalPrice: Money;
  readonly labelBarcode?: string;
  readonly createdAt: RealDate;
}

export interface PriceLabel {
  readonly productName: string;
  readonly barcode: string;
  readonly unitPrice: Money;
  readonly netWeight: Quantity;
  readonly totalPrice: Money;
  readonly packedAt: RealDate;
  readonly expiryDate?: RealDate;
  /** 低置信价签带标记，便于人工复核。 */
  readonly suspicious: boolean;
}

/** 识别模型在线指标（MLOps 视角）。 */
export interface RecognitionMetrics {
  readonly deviceId: string;
  readonly date: RealDate;
  readonly totalCount: number;
  readonly successCount: number;
  readonly needConfirmCount: number;
  readonly correctedCount: number;
  /** autoPassRate = success / total。 */
  readonly autoPassRate: number;
  /** accuracy = 未被纠正 / success。 */
  readonly accuracy: number;
  readonly avgLatencyMs: number;
  /** 高纠错品类 Top N：下一步补充训练的重点。 */
  readonly topConfusedProducts: readonly {
    readonly sku: SkuId;
    readonly productName: string;
    readonly correctionCount: number;
  }[];
}
