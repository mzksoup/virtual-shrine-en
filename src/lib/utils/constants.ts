/**
 * アプリケーション定数
 * Application constants
 */

// アプリケーション情報
export const APP_CONFIG = {
  name: "バーチャル神社 en",
  version: "1.0.0",
  description:
    "日本の伝統的な参拝体験をバーチャル化し、社会貢献への縁を結ぶWebアプリケーション",
} as const;

// 参拝フロー設定
export const SHRINE_FLOW = {
  totalSteps: 5,
  stepNames: ["鳥居", "手水舎", "拝殿", "絵馬奉納", "結果"] as const,
  autoTransitionDelay: 2000, // ミリ秒
} as const;

// アニメーション設定
export const ANIMATION_CONFIG = {
  defaultDuration: 0.3,
  slowDuration: 0.6,
  fastDuration: 0.15,
  easing: "easeInOut",
} as const;

// 音響設定
export const AUDIO_CONFIG = {
  defaultVolume: 0.7,
  fadeTime: 0.5,
  preloadTimeout: 5000,
} as const;

// AI設定
export const AI_CONFIG = {
  maxRetries: 3,
  timeout: 10000,
  fallbackEnabled: true,
} as const;

// ストレージ設定
export const STORAGE_CONFIG = {
  version: "1.0.0",
  maxEntries: 100,
  cleanupThreshold: 0.8,
} as const;
