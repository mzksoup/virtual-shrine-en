/**
 * 鳥居コンポーネント
 * Torii component - フルスクリーン対応の没入感のある鳥居表示
 */

"use client";

import { motion } from "framer-motion";

interface ToriiProps {
  className?: string;
  onEnterShrine?: () => void;
  showEnterButton?: boolean;
}

export default function Torii({
  className = "",
  onEnterShrine,
  showEnterButton = false,
}: ToriiProps) {
  return (
    <div
      className={`relative w-full h-full flex flex-col items-center justify-center ${className}`}
    >
      {/* 背景グラデーション */}
      <div className="absolute inset-0 bg-gradient-to-b from-orange-50 via-orange-100 to-orange-200" />

      {/* 鳥居のメインビジュアル */}
      <motion.div
        initial={{ opacity: 0, scale: 0.8 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 1.2, ease: "easeOut" }}
        className="relative z-10 text-center"
      >
        {/* 鳥居アイコン */}
        <motion.div
          initial={{ y: -20 }}
          animate={{ y: 0 }}
          transition={{
            duration: 2,
            repeat: Infinity,
            repeatType: "reverse",
            ease: "easeInOut",
          }}
          className="text-9xl md:text-[12rem] mb-6 filter drop-shadow-lg"
        >
          ⛩️
        </motion.div>

        {/* タイトル */}
        <motion.h1
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5, duration: 0.8 }}
          className="text-4xl md:text-6xl font-bold text-gray-800 mb-4 tracking-wide"
        >
          バーチャル神社 en
        </motion.h1>

        {/* サブタイトル */}
        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.8, duration: 0.8 }}
          className="text-lg md:text-xl text-gray-600 mb-8 max-w-md mx-auto leading-relaxed"
        >
          伝統的な参拝体験を通じて
          <br />
          社会貢献への縁を結ぶ
        </motion.p>

        {/* 参拝開始ボタン */}
        {showEnterButton && (
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1.2, duration: 0.8 }}
            className="mt-12"
          >
            <motion.button
              onClick={onEnterShrine}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className="inline-flex items-center px-8 py-4 bg-red-600 hover:bg-red-700 text-white font-bold rounded-lg text-xl transition-all duration-200 shadow-lg hover:shadow-xl focus:outline-none focus:ring-4 focus:ring-red-300"
            >
              <span className="mr-2">🙏</span>
              参拝をはじめる
            </motion.button>

            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 1.8, duration: 0.6 }}
              className="text-sm text-gray-500 mt-4"
            >
              心を整えて、参拝をはじめましょう
            </motion.p>
          </motion.div>
        )}
      </motion.div>

      {/* 装飾的な要素 */}
      <div className="absolute bottom-0 left-0 right-0 h-32 bg-gradient-to-t from-orange-300/20 to-transparent" />
    </div>
  );
}
