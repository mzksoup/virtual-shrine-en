/**
 * 分析関連の型定義
 * Types for analytics and tracking
 */

// 分析イベントカテゴリ
export enum AnalyticsCategory {
  SHRINE_EXPERIENCE = "shrine_experience",
  AI_INTERACTION = "ai_interaction",
  USER_ENGAGEMENT = "user_engagement",
}

// 分析イベント
export interface AnalyticsEvent {
  event: string;
  category: AnalyticsCategory;
  action: string;
  label?: string;
  value?: number;
  custom_parameters?: Record<string, string | number | boolean>;
}

// ユーザー行動追跡イベント
export enum UserActionEvent {
  // 参拝フロー
  TORII_ENTER = "torii_enter",
  TEMIZUYA_COMPLETE = "temizuya_complete",
  HAIDEN_WORSHIP_COMPLETE = "haiden_worship_complete",
  WISH_SUBMITTED = "wish_submitted",
  PLEDGE_CONFIRMED = "pledge_confirmed",
  OFFERING_COMPLETED = "offering_completed",
  EMA_CREATED = "ema_created",
  MIKUJI_GENERATED = "mikuji_generated",

  // AI インタラクション
  AI_ANALYSIS_START = "ai_analysis_start",
  AI_ANALYSIS_COMPLETE = "ai_analysis_complete",
  AI_ANALYSIS_ERROR = "ai_analysis_error",

  // ユーザーエンゲージメント
  RETURN_VISIT = "return_visit",
  GOSHUIN_VIEW = "goshuin_view",
  SOUND_TOGGLE = "sound_toggle",
}

// パフォーマンス指標
export interface PerformanceMetrics {
  pageLoadTime: number;
  animationFrameRate: number;
  audioLoadTime: number;
  aiResponseTime: number;
}
