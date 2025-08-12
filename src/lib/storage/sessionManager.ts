/**
 * セッション管理ユーティリティ
 * Session management utilities for user visit tracking
 */

import { STORAGE_KEYS } from "@/types/storage";

// セッションデータの型定義
interface SessionData {
  sessionId: string;
  startTime: Date;
  lastActivity: Date;
  pageViews: number;
  currentFlow: string;
  isNewVisitor: boolean;
}

// セッション設定
const SESSION_CONFIG = {
  TIMEOUT_MINUTES: 30, // セッションタイムアウト（分）
  STORAGE_KEY: STORAGE_KEYS.USER_SESSION,
};

/**
 * 新しいセッションIDを生成
 */
const generateSessionId = (): string => {
  const timestamp = Date.now();
  const random = Math.random().toString(36).substr(2, 9);
  return `session_${timestamp}_${random}`;
};

/**
 * 現在のセッションデータを取得
 */
export const getCurrentSession = (): SessionData | null => {
  try {
    if (typeof window === "undefined") return null;

    const stored = sessionStorage.getItem(SESSION_CONFIG.STORAGE_KEY);
    if (!stored) return null;

    const session = JSON.parse(stored);

    // 日付文字列をDateオブジェクトに変換
    return {
      ...session,
      startTime: new Date(session.startTime),
      lastActivity: new Date(session.lastActivity),
    };
  } catch (error) {
    console.error("Error getting current session:", error);
    return null;
  }
};

/**
 * セッションを開始
 */
export const startSession = (isNewVisitor: boolean = false): SessionData => {
  const session: SessionData = {
    sessionId: generateSessionId(),
    startTime: new Date(),
    lastActivity: new Date(),
    pageViews: 1,
    currentFlow: "torii",
    isNewVisitor,
  };

  saveSession(session);
  return session;
};

/**
 * セッションデータを保存
 */
export const saveSession = (session: SessionData): void => {
  try {
    if (typeof window === "undefined") return;

    sessionStorage.setItem(SESSION_CONFIG.STORAGE_KEY, JSON.stringify(session));
  } catch (error) {
    console.error("Error saving session:", error);
  }
};

/**
 * セッションを更新
 */
export const updateSession = (
  updates: Partial<SessionData>
): SessionData | null => {
  const currentSession = getCurrentSession();
  if (!currentSession) return null;

  const updatedSession: SessionData = {
    ...currentSession,
    ...updates,
    lastActivity: new Date(),
  };

  saveSession(updatedSession);
  return updatedSession;
};

/**
 * ページビューを記録
 */
export const recordPageView = (flowState: string): void => {
  const session = getCurrentSession();
  if (session) {
    updateSession({
      pageViews: session.pageViews + 1,
      currentFlow: flowState,
    });
  }
};

/**
 * セッションが有効かチェック
 */
export const isSessionValid = (session: SessionData): boolean => {
  const now = new Date();
  const lastActivity = new Date(session.lastActivity);
  const diffMinutes = (now.getTime() - lastActivity.getTime()) / (1000 * 60);

  return diffMinutes < SESSION_CONFIG.TIMEOUT_MINUTES;
};

/**
 * セッションを取得または作成
 */
export const getOrCreateSession = (
  isNewVisitor: boolean = false
): SessionData => {
  const existingSession = getCurrentSession();

  if (existingSession && isSessionValid(existingSession)) {
    // 既存の有効なセッションを更新
    return updateSession({}) || existingSession;
  } else {
    // 新しいセッションを作成
    return startSession(isNewVisitor);
  }
};

/**
 * セッション統計を取得
 */
export const getSessionStats = (): {
  duration: number; // セッション継続時間（分）
  pageViews: number;
  currentFlow: string;
} | null => {
  const session = getCurrentSession();
  if (!session) return null;

  const now = new Date();
  const startTime = new Date(session.startTime);
  const duration = (now.getTime() - startTime.getTime()) / (1000 * 60);

  return {
    duration: Math.round(duration),
    pageViews: session.pageViews,
    currentFlow: session.currentFlow,
  };
};

/**
 * セッションを終了
 */
export const endSession = (): void => {
  try {
    if (typeof window === "undefined") return;

    sessionStorage.removeItem(SESSION_CONFIG.STORAGE_KEY);
  } catch (error) {
    console.error("Error ending session:", error);
  }
};

/**
 * セッション情報をクリア
 */
export const clearSessionData = (): void => {
  endSession();
};

/**
 * 新規訪問者かどうかを判定
 */
export const isNewVisitor = (): boolean => {
  try {
    if (typeof window === "undefined") return true;

    // LocalStorageに過去の訪問記録があるかチェック
    const hasVisitHistory =
      localStorage.getItem(STORAGE_KEYS.MAIN_DATA) !== null;
    return !hasVisitHistory;
  } catch (error) {
    console.error("Error checking if new visitor:", error);
    return true;
  }
};

/**
 * セッション開始時の初期化処理
 */
export const initializeSession = (): SessionData => {
  const newVisitor = isNewVisitor();
  return getOrCreateSession(newVisitor);
};

/**
 * ブラウザ終了時のクリーンアップ
 */
export const setupSessionCleanup = (): void => {
  if (typeof window === "undefined") return;

  // ページ離脱時にセッション統計を記録
  window.addEventListener("beforeunload", () => {
    const stats = getSessionStats();
    if (stats) {
      // 必要に応じて分析データとして送信
      console.log("Session ended:", stats);
    }
  });

  // ページ非表示時にセッションを一時停止
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) {
      const session = getCurrentSession();
      if (session) {
        updateSession({ lastActivity: new Date() });
      }
    }
  });
};
