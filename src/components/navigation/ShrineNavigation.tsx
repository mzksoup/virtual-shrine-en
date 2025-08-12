/**
 * 神社参拝ナビゲーションコンポーネント
 * Shrine pilgrimage navigation component
 */

"use client";

import { motion } from "framer-motion";
import { useShrineNavigation } from "@/lib/hooks/useShrineNavigation";
import { ShrineStep } from "@/lib/navigation/shrineNavigation";

interface ShrineNavigationProps {
  showProgress?: boolean;
  showBackButton?: boolean;
  className?: string;
}

export default function ShrineNavigation({
  showProgress = true,
  showBackButton = true,
  className = "",
}: ShrineNavigationProps) {
  const {
    currentStep,
    stepDisplayName,
    progress,
    canGoPrevious,
    goToPreviousStep,
    restartPilgrimage,
  } = useShrineNavigation();

  // 鳥居画面では表示しない
  if (currentStep === ShrineStep.TORII) {
    return null;
  }

  return (
    <div
      className={`fixed top-0 left-0 right-0 z-50 bg-white/90 backdrop-blur-sm border-b border-gray-200 ${className}`}
    >
      <div className="container mx-auto px-4 py-3">
        <div className="flex items-center justify-between">
          {/* 戻るボタン */}
          <div className="flex items-center space-x-4">
            {showBackButton && canGoPrevious && (
              <motion.button
                onClick={goToPreviousStep}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className="flex items-center px-3 py-2 text-gray-600 hover:text-gray-800 transition-colors"
              >
                <span className="mr-1">←</span>
                戻る
              </motion.button>
            )}

            {/* ホームボタン */}
            <motion.button
              onClick={restartPilgrimage}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className="flex items-center px-3 py-2 text-gray-600 hover:text-gray-800 transition-colors"
            >
              <span className="mr-1">⛩️</span>
              最初から
            </motion.button>
          </div>

          {/* 現在のステップ表示 */}
          <div className="text-center">
            <h2 className="text-lg font-semibold text-gray-800">
              {stepDisplayName}
            </h2>
            {showProgress && (
              <div className="text-sm text-gray-500">{progress}% 完了</div>
            )}
          </div>

          {/* 右側のスペース（バランス調整） */}
          <div className="w-24"></div>
        </div>

        {/* プログレスバー */}
        {showProgress && (
          <motion.div
            className="mt-3 w-full bg-gray-200 rounded-full h-2"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.3 }}
          >
            <motion.div
              className="bg-red-600 h-2 rounded-full"
              initial={{ width: 0 }}
              animate={{ width: `${progress}%` }}
              transition={{ duration: 0.8, ease: "easeOut" }}
            />
          </motion.div>
        )}
      </div>
    </div>
  );
}
