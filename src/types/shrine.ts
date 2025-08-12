/**
 * 神社関連の型定義
 * Core types for shrine-related functionality
 */

// 願意カテゴリ分類
export enum WishCategory {
  HEALTH = "health", // 健康
  FAMILY = "family", // 家族
  EDUCATION = "education", // 教育
  ENVIRONMENT = "environment", // 環境
  COMMUNITY = "community", // 地域
  DISASTER = "disaster", // 災害
  PEACE = "peace", // 平和
  PROSPERITY = "prosperity", // 繁栄
}

// 参拝フロー状態
export enum ShrineFlowState {
  TORII = "torii", // 鳥居
  TEMIZUYA = "temizuya", // 手水舎
  HAIDEN = "haiden", // 拝殿
  EMA_OFFERING = "ema_offering", // 絵馬奉納
  RESULTS = "results", // 結果表示
}

// 参拝作法の状態
export interface WorshipState {
  bowCount: number; // お辞儀回数
  clapCount: number; // 拍手回数
  isCompleted: boolean; // 作法完了フラグ
}

// 手水舎の状態
export interface TemizuyaState {
  isLadleActive: boolean; // 柄杓が操作中か
  waterFlowActive: boolean; // 水が流れているか
  isCompleted: boolean; // 清めの所作完了フラグ
}
