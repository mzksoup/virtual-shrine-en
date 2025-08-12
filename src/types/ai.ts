/**
 * AI機能関連の型定義
 * Types for AI functionality and OpenAI integration
 */

import { WishCategory } from "./shrine";

// AI分析リクエスト
export interface AIAnalysisRequest {
  wishContent: string;
  additionalContext?: string;
}

// AI分析レスポンス
export interface AIAnalysisResponse {
  category: WishCategory;
  tags: string[];
  confidence: number; // 0-1の信頼度
  pledgeTemplate: string;
  reasoning?: string; // 分析理由（デバッグ用）
}

// 誓いテンプレート生成リクエスト
export interface PledgeGenerationRequest {
  wishContent: string;
  category: WishCategory;
  tags: string[];
}

// 誓いテンプレート生成レスポンス
export interface PledgeGenerationResponse {
  template: string;
  alternatives: string[]; // 代替案
  difficulty: "easy" | "medium" | "hard";
}

// みくじアドバイス生成リクエスト
export interface MikujiGenerationRequest {
  category: WishCategory;
  tags: string[];
}

// みくじアドバイス生成レスポンス
export interface MikujiGenerationResponse {
  advice: string;
  npoCategory: string;
  actionSuggestions: string[];
}

// AI API エラー
export interface AIError {
  code: string;
  message: string;
  retryable: boolean;
}

// AI機能の設定
export interface AIConfig {
  apiKey: string;
  model: string;
  maxTokens: number;
  temperature: number;
  timeout: number; // タイムアウト（ミリ秒）
}
