/**
 * 手水舎画面
 * Temizuya (purification) page
 */

"use client";

import { WaterSound, AudioControls } from "@/components/audio";

export default function TemizuyaPage() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-blue-50 to-blue-100">
      <div className="container mx-auto px-4 py-8 pt-20">
        {/* 音響制御（コンパクト表示） */}
        <div className="fixed top-4 right-4 z-10">
          <AudioControls compact={true} />
        </div>

        <h1 className="text-3xl font-bold text-center text-gray-800 mb-8">
          手水舎
        </h1>

        <div className="max-w-2xl mx-auto text-center space-y-8">
          <p className="text-gray-600 mb-8">手水舎での清めの所作を行います</p>

          {/* 柄杓のインタラクティブ要素 */}
          <div className="bg-white rounded-lg shadow-lg p-8">
            <div className="mb-6">
              <div className="text-6xl mb-4">🥄</div>
              <h2 className="text-xl font-semibold text-gray-800 mb-2">
                柄杓を傾けて清めの水を流しましょう
              </h2>
              <p className="text-sm text-gray-600">
                柄杓をクリックすると水音が流れます
              </p>
            </div>

            <WaterSound
              volume={0.8}
              fadeIn={0.3}
              fadeOut={0.5}
              className="inline-block"
            >
              <div className="px-8 py-4 bg-blue-500 text-white rounded-full hover:bg-blue-600 transition-colors cursor-pointer text-lg font-medium">
                柄杓を傾ける
              </div>
            </WaterSound>
          </div>

          {/* 所作の説明 */}
          <div className="bg-white/80 rounded-lg p-6">
            <h3 className="text-lg font-semibold text-gray-800 mb-4">
              清めの所作
            </h3>
            <div className="space-y-2 text-sm text-gray-700 text-left">
              <p>1. 右手で柄杓を取り、左手を清める</p>
              <p>2. 左手で柄杓を持ち替え、右手を清める</p>
              <p>3. 再び右手で柄杓を持ち、左手に水を受けて口をすすぐ</p>
              <p>4. 柄杓を立てて柄の部分を清める</p>
            </div>
          </div>

          {/* 次へのボタン */}
          <div className="pt-8">
            <button
              onClick={() => {
                // TODO: 所作完了後に自動遷移する実装
                // 現在は手動で次へ進む
                window.location.href = "/haiden";
              }}
              className="px-8 py-3 bg-green-500 text-white rounded-full hover:bg-green-600 transition-colors font-medium"
            >
              拝殿へ進む
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
