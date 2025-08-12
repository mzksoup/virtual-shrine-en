/**
 * ストレージデバッグコンポーネント
 * Debug component for testing storage functionality
 */

"use client";

import React from "react";
import { useShrineStore } from "@/lib/store/shrineStore";
import { useVisitHistory } from "@/lib/hooks/useVisitHistory";
import { useStorage } from "@/components/providers/StorageProvider";
import { WishCategory } from "@/types/shrine";
import { Wish, Pledge, Offering, DigitalEma, GoEnMikuji } from "@/types/wish";

export const StorageDebug: React.FC = () => {
  const {
    currentFlow,
    user,
    settings,
    worshipState,
    temizuyaState,
    currentSession,
    history,
    loading,
    errors,
    // Actions
    nextFlow,
    resetFlow,
    bow,
    clap,
    setCurrentWish,
    incrementVisitCount,
    updateUserSettings,
    addToHistory,
    clearHistory,
  } = useShrineStore();

  const { visitStats, exportHistory } = useVisitHistory();
  const { isInitialized, isLoading, error } = useStorage();

  // テスト用の願いを作成
  const createTestWish = () => {
    const testWish: Wish = {
      id: `wish_${Date.now()}`,
      content: "家族の健康と幸せを願います",
      category: WishCategory.HEALTH,
      tags: ["健康", "家族", "幸せ"],
      createdAt: new Date(),
    };

    setCurrentWish(testWish);
  };

  // テスト用の完全なセッションを作成
  const createTestSession = () => {
    const wish: Wish = {
      id: `wish_${Date.now()}`,
      content: "環境保護に貢献したい",
      category: WishCategory.ENVIRONMENT,
      tags: ["環境", "地球", "未来"],
      createdAt: new Date(),
    };

    const pledge: Pledge = {
      id: `pledge_${Date.now()}`,
      wishId: wish.id,
      content: "毎週エコバッグを使って買い物をする",
      template: "今週エコバッグを使った買い物を3回行う",
      isCompleted: false,
      dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 1週間後
      createdAt: new Date(),
    };

    const offering: Offering = {
      id: `offering_${Date.now()}`,
      wishId: wish.id,
      amount: 500,
      isReal: false,
      createdAt: new Date(),
    };

    const ema: DigitalEma = {
      id: `ema_${Date.now()}`,
      wish,
      pledge,
      offering,
      createdAt: new Date(),
    };

    const mikuji: GoEnMikuji = {
      id: `mikuji_${Date.now()}`,
      wishCategory: wish.category,
      advice: "環境保護団体への寄付を通じて、地球の未来に貢献しましょう",
      npoCategory: "環境（海洋保護）",
      createdAt: new Date(),
    };

    // セッションに設定
    useShrineStore.getState().setCurrentWish(wish);
    useShrineStore.getState().setCurrentPledge(pledge);
    useShrineStore.getState().setCurrentOffering(offering);
    useShrineStore.getState().setCurrentEma(ema);
    useShrineStore.getState().setCurrentMikuji(mikuji);
  };

  if (!isInitialized) {
    return (
      <div className="p-4 bg-yellow-100 border border-yellow-400 rounded">
        <p>ストレージシステムが初期化されていません...</p>
        {isLoading && <p>読み込み中...</p>}
        {error && <p className="text-red-600">エラー: {error}</p>}
      </div>
    );
  }

  return (
    <div className="p-6 bg-white rounded-lg shadow-lg max-w-4xl mx-auto">
      <h2 className="text-2xl font-bold mb-6 text-gray-800">
        ストレージシステム デバッグ
      </h2>

      {/* エラー表示 */}
      {(errors.storage || errors.ai || errors.audio) && (
        <div className="mb-4 p-4 bg-red-100 border border-red-400 rounded">
          <h3 className="font-bold text-red-800">エラー:</h3>
          {errors.storage && <p>ストレージ: {errors.storage}</p>}
          {errors.ai && <p>AI: {errors.ai}</p>}
          {errors.audio && <p>音響: {errors.audio}</p>}
        </div>
      )}

      {/* ローディング状態 */}
      {(loading.storage || loading.ai || loading.audio) && (
        <div className="mb-4 p-4 bg-blue-100 border border-blue-400 rounded">
          <h3 className="font-bold text-blue-800">読み込み中:</h3>
          {loading.storage && <p>ストレージ処理中...</p>}
          {loading.ai && <p>AI処理中...</p>}
          {loading.audio && <p>音響処理中...</p>}
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* ユーザー情報 */}
        <div className="space-y-4">
          <h3 className="text-lg font-semibold text-gray-700">ユーザー情報</h3>
          <div className="bg-gray-50 p-4 rounded">
            <p>
              <strong>ID:</strong> {user.id}
            </p>
            <p>
              <strong>訪問回数:</strong> {user.visitCount}
            </p>
            <p>
              <strong>最終訪問:</strong> {user.lastVisit.toLocaleString()}
            </p>
            <p>
              <strong>初回訪問:</strong> {user.firstVisit.toLocaleString()}
            </p>
          </div>

          <div className="space-x-2">
            <button
              onClick={incrementVisitCount}
              className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600"
            >
              訪問回数を増やす
            </button>
            <button
              onClick={() =>
                updateUserSettings({ soundEnabled: !settings.soundEnabled })
              }
              className="px-4 py-2 bg-green-500 text-white rounded hover:bg-green-600"
            >
              音響設定切替
            </button>
          </div>
        </div>

        {/* 現在の状態 */}
        <div className="space-y-4">
          <h3 className="text-lg font-semibold text-gray-700">現在の状態</h3>
          <div className="bg-gray-50 p-4 rounded">
            <p>
              <strong>フロー:</strong> {currentFlow}
            </p>
            <p>
              <strong>お辞儀:</strong> {worshipState.bowCount}回
            </p>
            <p>
              <strong>拍手:</strong> {worshipState.clapCount}回
            </p>
            <p>
              <strong>参拝完了:</strong>{" "}
              {worshipState.isCompleted ? "はい" : "いいえ"}
            </p>
            <p>
              <strong>柄杓アクティブ:</strong>{" "}
              {temizuyaState.isLadleActive ? "はい" : "いいえ"}
            </p>
            <p>
              <strong>水流中:</strong>{" "}
              {temizuyaState.waterFlowActive ? "はい" : "いいえ"}
            </p>
          </div>

          <div className="space-x-2">
            <button
              onClick={bow}
              className="px-4 py-2 bg-purple-500 text-white rounded hover:bg-purple-600"
            >
              お辞儀
            </button>
            <button
              onClick={clap}
              className="px-4 py-2 bg-pink-500 text-white rounded hover:bg-pink-600"
            >
              拍手
            </button>
            <button
              onClick={nextFlow}
              className="px-4 py-2 bg-indigo-500 text-white rounded hover:bg-indigo-600"
            >
              次のフロー
            </button>
          </div>
        </div>

        {/* 現在のセッション */}
        <div className="space-y-4">
          <h3 className="text-lg font-semibold text-gray-700">
            現在のセッション
          </h3>
          <div className="bg-gray-50 p-4 rounded">
            <p>
              <strong>願い:</strong> {currentSession.wish?.content || "なし"}
            </p>
            <p>
              <strong>誓い:</strong> {currentSession.pledge?.content || "なし"}
            </p>
            <p>
              <strong>奉納額:</strong> {currentSession.offering?.amount || 0}円
            </p>
            <p>
              <strong>絵馬:</strong>{" "}
              {currentSession.ema ? "作成済み" : "未作成"}
            </p>
            <p>
              <strong>みくじ:</strong>{" "}
              {currentSession.mikuji ? "引き済み" : "未実行"}
            </p>
          </div>

          <div className="space-x-2">
            <button
              onClick={createTestWish}
              className="px-4 py-2 bg-yellow-500 text-white rounded hover:bg-yellow-600"
            >
              テスト願い作成
            </button>
            <button
              onClick={createTestSession}
              className="px-4 py-2 bg-orange-500 text-white rounded hover:bg-orange-600"
            >
              完全セッション作成
            </button>
          </div>
        </div>

        {/* 履歴統計 */}
        <div className="space-y-4">
          <h3 className="text-lg font-semibold text-gray-700">履歴統計</h3>
          <div className="bg-gray-50 p-4 rounded">
            <p>
              <strong>総参拝回数:</strong> {visitStats.totalVisits}
            </p>
            <p>
              <strong>絵馬数:</strong> {visitStats.totalEmas}
            </p>
            <p>
              <strong>誓い完了率:</strong>{" "}
              {visitStats.pledgeCompletionRate.toFixed(1)}%
            </p>
            <p>
              <strong>願い数:</strong> {history.wishes.length}
            </p>
            <p>
              <strong>御朱印帳エントリ:</strong> {history.goshuin.length}
            </p>
          </div>

          <div className="space-x-2">
            <button
              onClick={addToHistory}
              className="px-4 py-2 bg-teal-500 text-white rounded hover:bg-teal-600"
            >
              履歴に追加
            </button>
            <button
              onClick={exportHistory}
              className="px-4 py-2 bg-cyan-500 text-white rounded hover:bg-cyan-600"
            >
              履歴エクスポート
            </button>
            <button
              onClick={clearHistory}
              className="px-4 py-2 bg-red-500 text-white rounded hover:bg-red-600"
            >
              履歴クリア
            </button>
          </div>
        </div>
      </div>

      {/* 設定 */}
      <div className="mt-6 space-y-4">
        <h3 className="text-lg font-semibold text-gray-700">設定</h3>
        <div className="bg-gray-50 p-4 rounded">
          <p>
            <strong>音響有効:</strong>{" "}
            {settings.soundEnabled ? "はい" : "いいえ"}
          </p>
          <p>
            <strong>アニメーション有効:</strong>{" "}
            {settings.animationsEnabled ? "はい" : "いいえ"}
          </p>
          <p>
            <strong>音量:</strong> {(settings.volume * 100).toFixed(0)}%
          </p>
          <p>
            <strong>言語:</strong> {settings.language}
          </p>
        </div>
      </div>

      {/* リセットボタン */}
      <div className="mt-6 pt-4 border-t">
        <button
          onClick={resetFlow}
          className="px-6 py-3 bg-gray-500 text-white rounded hover:bg-gray-600"
        >
          フローをリセット
        </button>
      </div>
    </div>
  );
};
