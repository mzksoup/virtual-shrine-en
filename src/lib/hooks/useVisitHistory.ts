/**
 * 参拝履歴管理フック
 * Custom hook for managing visit history and shrine data
 */

"use client";

import { useCallback, useMemo } from "react";
import { useShrineStore } from "@/lib/store/shrineStore";
import { WishCategory } from "@/types/shrine";

/**
 * 参拝履歴管理フック
 */
export const useVisitHistory = () => {
  const {
    history,
    user,
    loadHistory,
    clearHistory,
    addToHistory,
    loading,
    errors,
  } = useShrineStore();

  /**
   * 御朱印帳データを取得（最新順）
   */
  const goshuinEntries = useMemo(() => {
    return [...history.goshuin].sort(
      (a, b) => b.createdAt.getTime() - a.createdAt.getTime()
    );
  }, [history.goshuin]);

  /**
   * 最新の参拝記録を取得
   */
  const latestVisit = useMemo(() => {
    return goshuinEntries[0] || null;
  }, [goshuinEntries]);

  /**
   * 参拝統計を計算
   */
  const visitStats = useMemo(() => {
    const totalVisits = user.visitCount;
    const totalEmas = history.emas.length;
    const completedPledges = history.pledges.filter(
      (p) => p.isCompleted
    ).length;
    const totalPledges = history.pledges.length;

    // カテゴリ別の願い統計
    const wishCategories = history.wishes.reduce((acc, wish) => {
      acc[wish.category] = (acc[wish.category] || 0) + 1;
      return acc;
    }, {} as Record<WishCategory, number>);

    // 最も多い願いカテゴリ
    const mostCommonCategory = Object.entries(wishCategories).reduce(
      (max, [category, count]) =>
        count > max.count ? { category: category as WishCategory, count } : max,
      { category: WishCategory.HEALTH, count: 0 }
    );

    // 参拝継続日数（初回訪問からの日数）
    const daysSinceFirst = Math.floor(
      (user.lastVisit.getTime() - user.firstVisit.getTime()) /
        (1000 * 60 * 60 * 24)
    );

    return {
      totalVisits,
      totalEmas,
      completedPledges,
      totalPledges,
      pledgeCompletionRate:
        totalPledges > 0 ? (completedPledges / totalPledges) * 100 : 0,
      wishCategories,
      mostCommonCategory,
      daysSinceFirst,
    };
  }, [user, history]);

  /**
   * 特定の期間の参拝記録を取得
   */
  const getVisitsByPeriod = useCallback(
    (days: number) => {
      const cutoffDate = new Date();
      cutoffDate.setDate(cutoffDate.getDate() - days);

      return goshuinEntries.filter((entry) => entry.createdAt >= cutoffDate);
    },
    [goshuinEntries]
  );

  /**
   * 特定のカテゴリの願いを取得
   */
  const getWishesByCategory = useCallback(
    (category: WishCategory) => {
      return history.wishes.filter((wish) => wish.category === category);
    },
    [history.wishes]
  );

  /**
   * 未完了の誓いを取得
   */
  const getIncompletePledges = useCallback(() => {
    return history.pledges.filter((pledge) => !pledge.isCompleted);
  }, [history.pledges]);

  /**
   * 期限切れの誓いを取得
   */
  const getOverduePledges = useCallback(() => {
    const now = new Date();
    return history.pledges.filter(
      (pledge) => !pledge.isCompleted && pledge.dueDate < now
    );
  }, [history.pledges]);

  /**
   * 誓いの進捗を更新
   */
  const updatePledgeProgress = useCallback(
    (pledgeId: string, isCompleted: boolean) => {
      // ストアを更新（実際の実装では適切なアクションを呼び出す）
      // この部分は後のタスクで実装される予定
      console.log("Pledge progress updated:", { pledgeId, isCompleted });
    },
    []
  );

  /**
   * 参拝記録をエクスポート（JSON形式）
   */
  const exportHistory = useCallback(() => {
    const exportData = {
      user: {
        visitCount: user.visitCount,
        firstVisit: user.firstVisit,
        lastVisit: user.lastVisit,
      },
      statistics: visitStats,
      goshuin: goshuinEntries,
      exportedAt: new Date(),
    };

    const dataStr = JSON.stringify(exportData, null, 2);
    const dataBlob = new Blob([dataStr], { type: "application/json" });

    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `virtual-shrine-history-${
      new Date().toISOString().split("T")[0]
    }.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }, [user, visitStats, goshuinEntries]);

  /**
   * 参拝記録の検索
   */
  const searchHistory = useCallback(
    (query: string) => {
      const lowerQuery = query.toLowerCase();

      return goshuinEntries.filter(
        (entry) =>
          entry.ema.wish.content.toLowerCase().includes(lowerQuery) ||
          entry.ema.pledge.content.toLowerCase().includes(lowerQuery) ||
          entry.mikuji.advice.toLowerCase().includes(lowerQuery)
      );
    },
    [goshuinEntries]
  );

  /**
   * 月別の参拝統計を取得
   */
  const getMonthlyStats = useCallback(() => {
    const monthlyData: Record<string, number> = {};

    goshuinEntries.forEach((entry) => {
      const monthKey = entry.createdAt.toISOString().slice(0, 7); // YYYY-MM
      monthlyData[monthKey] = (monthlyData[monthKey] || 0) + 1;
    });

    return Object.entries(monthlyData)
      .map(([month, count]) => ({ month, count }))
      .sort((a, b) => a.month.localeCompare(b.month));
  }, [goshuinEntries]);

  return {
    // データ
    goshuinEntries,
    latestVisit,
    visitStats,

    // 状態
    isLoading: loading.storage,
    error: errors.storage,

    // アクション
    loadHistory,
    clearHistory,
    addToHistory,

    // ユーティリティ関数
    getVisitsByPeriod,
    getWishesByCategory,
    getIncompletePledges,
    getOverduePledges,
    updatePledgeProgress,
    exportHistory,
    searchHistory,
    getMonthlyStats,
  };
};
