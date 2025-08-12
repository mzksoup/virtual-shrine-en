/**
 * ストレージプロバイダー
 * Storage provider component for initializing storage systems
 */

"use client";

import React, {
  createContext,
  useContext,
  useEffect,
  useState,
  useCallback,
} from "react";
import { useShrineStore } from "@/lib/store/shrineStore";
import { initIndexedDB } from "@/lib/storage/indexedDB";
import {
  initializeSession,
  setupSessionCleanup,
} from "@/lib/storage/sessionManager";

// ストレージコンテキストの型定義
interface StorageContextType {
  isInitialized: boolean;
  isLoading: boolean;
  error: string | null;
  retryInitialization: () => void;
}

// ストレージコンテキスト
const StorageContext = createContext<StorageContextType | undefined>(undefined);

// ストレージプロバイダーのProps
interface StorageProviderProps {
  children: React.ReactNode;
}

/**
 * ストレージプロバイダーコンポーネント
 */
export const StorageProvider: React.FC<StorageProviderProps> = ({
  children,
}) => {
  const [isInitialized, setIsInitialized] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const initialize = useShrineStore((state) => state.initialize);
  const setStorageError = useShrineStore((state) => state.setError);

  /**
   * ストレージシステムを初期化
   */
  const initializeStorage = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);

      // セッション管理を初期化
      initializeSession();
      setupSessionCleanup();

      // IndexedDBを初期化
      await initIndexedDB();

      // Zustandストアを初期化
      await initialize();

      setIsInitialized(true);
    } catch (err) {
      const errorMessage =
        err instanceof Error ? err.message : "ストレージの初期化に失敗しました";
      setError(errorMessage);
      setStorageError("storage", errorMessage);
      console.error("Storage initialization failed:", err);
    } finally {
      setIsLoading(false);
    }
  }, [initialize, setStorageError]);

  /**
   * 初期化を再試行
   */
  const retryInitialization = () => {
    initializeStorage();
  };

  // コンポーネントマウント時に初期化
  useEffect(() => {
    initializeStorage();
  }, [initializeStorage]);

  // コンテキスト値
  const contextValue: StorageContextType = {
    isInitialized,
    isLoading,
    error,
    retryInitialization,
  };

  return (
    <StorageContext.Provider value={contextValue}>
      {children}
    </StorageContext.Provider>
  );
};

/**
 * ストレージコンテキストを使用するカスタムフック
 */
export const useStorage = (): StorageContextType => {
  const context = useContext(StorageContext);
  if (context === undefined) {
    throw new Error("useStorage must be used within a StorageProvider");
  }
  return context;
};

/**
 * ストレージ初期化状態を表示するコンポーネント
 */
export const StorageInitializer: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const { isInitialized, isLoading, error, retryInitialization } = useStorage();

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-b from-slate-900 to-slate-800">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-amber-400 mx-auto mb-4"></div>
          <p className="text-white text-lg">神社を準備しています...</p>
          <p className="text-slate-300 text-sm mt-2">
            データを読み込んでいます
          </p>
        </div>
      </div>
    );
  }

  if (error && !isInitialized) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-b from-slate-900 to-slate-800">
        <div className="text-center max-w-md mx-auto px-4">
          <div className="text-red-400 text-6xl mb-4">⚠️</div>
          <h2 className="text-white text-xl font-bold mb-4">初期化エラー</h2>
          <p className="text-slate-300 mb-6">{error}</p>
          <button
            onClick={retryInitialization}
            className="bg-amber-600 hover:bg-amber-700 text-white px-6 py-3 rounded-lg font-medium transition-colors"
          >
            再試行
          </button>
          <p className="text-slate-400 text-sm mt-4">
            問題が続く場合は、ブラウザのキャッシュをクリアしてください
          </p>
        </div>
      </div>
    );
  }

  return <>{children}</>;
};
