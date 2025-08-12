/**
 * 音響システムのデモコンポーネント
 * Audio system demo component
 */

"use client";

import React from "react";
import { useAudio } from "./AudioManager";
import { SoundType } from "@/types/audio";
import WaterSound from "./WaterSound";
import ClapSound from "./ClapSound";
import CoinDropSound from "./CoinDropSound";
import AudioControls from "./AudioControls";

export function AudioDemo() {
  const { playSound, isInitialized, isUserInteracted } = useAudio();

  const handlePlaySound = async (soundType: SoundType) => {
    await playSound(soundType);
  };

  return (
    <div className="max-w-4xl mx-auto p-6 space-y-8">
      <div className="text-center">
        <h1 className="text-3xl font-bold text-gray-800 mb-4">
          バーチャル神社 音響システム
        </h1>
        <p className="text-gray-600">
          Web Audio API を使用した音響効果のデモンストレーション
        </p>
      </div>

      {/* システム状態 */}
      <div className="bg-gray-50 rounded-lg p-4">
        <h2 className="text-lg font-semibold mb-2">システム状態</h2>
        <div className="grid grid-cols-2 gap-4 text-sm">
          <div>
            <span className="font-medium">初期化状態:</span>
            <span
              className={`ml-2 px-2 py-1 rounded ${
                isInitialized
                  ? "bg-green-100 text-green-800"
                  : "bg-red-100 text-red-800"
              }`}
            >
              {isInitialized ? "初期化済み" : "未初期化"}
            </span>
          </div>
          <div>
            <span className="font-medium">ユーザー操作:</span>
            <span
              className={`ml-2 px-2 py-1 rounded ${
                isUserInteracted
                  ? "bg-green-100 text-green-800"
                  : "bg-yellow-100 text-yellow-800"
              }`}
            >
              {isUserInteracted ? "操作済み" : "操作待ち"}
            </span>
          </div>
        </div>
      </div>

      {/* 音響制御 */}
      <AudioControls showIndividualControls={true} />

      {/* 直接再生ボタン */}
      <div className="bg-white rounded-lg shadow-md p-6">
        <h2 className="text-lg font-semibold mb-4">直接再生</h2>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
          <button
            onClick={() => handlePlaySound(SoundType.WATER_FLOW)}
            className="p-4 bg-blue-100 hover:bg-blue-200 rounded-lg transition-colors"
          >
            <div className="text-2xl mb-2">💧</div>
            <div className="text-sm font-medium">水音</div>
          </button>

          <button
            onClick={() => handlePlaySound(SoundType.CLAP)}
            className="p-4 bg-green-100 hover:bg-green-200 rounded-lg transition-colors"
          >
            <div className="text-2xl mb-2">👏</div>
            <div className="text-sm font-medium">拍手音</div>
          </button>

          <button
            onClick={() => handlePlaySound(SoundType.COIN_DROP)}
            className="p-4 bg-yellow-100 hover:bg-yellow-200 rounded-lg transition-colors"
          >
            <div className="text-2xl mb-2">🪙</div>
            <div className="text-sm font-medium">コイン音</div>
          </button>

          <button
            onClick={() => handlePlaySound(SoundType.BELL)}
            className="p-4 bg-purple-100 hover:bg-purple-200 rounded-lg transition-colors"
          >
            <div className="text-2xl mb-2">🔔</div>
            <div className="text-sm font-medium">鈴の音</div>
          </button>

          <button
            onClick={() => handlePlaySound(SoundType.AMBIENT)}
            className="p-4 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors"
          >
            <div className="text-2xl mb-2">🌸</div>
            <div className="text-sm font-medium">環境音</div>
          </button>
        </div>
      </div>

      {/* コンポーネント使用例 */}
      <div className="bg-white rounded-lg shadow-md p-6">
        <h2 className="text-lg font-semibold mb-4">コンポーネント使用例</h2>
        <div className="space-y-4">
          <div className="p-4 border border-gray-200 rounded-lg">
            <h3 className="font-medium mb-2">手水舎の水音</h3>
            <WaterSound className="inline-block">
              <div className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 cursor-pointer">
                柄杓を傾ける
              </div>
            </WaterSound>
          </div>

          <div className="p-4 border border-gray-200 rounded-lg">
            <h3 className="font-medium mb-2">拝殿での拍手（2回）</h3>
            <ClapSound
              clapCount={2}
              clapInterval={300}
              className="inline-block"
            >
              <div className="px-4 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 cursor-pointer">
                二拍手
              </div>
            </ClapSound>
          </div>

          <div className="p-4 border border-gray-200 rounded-lg">
            <h3 className="font-medium mb-2">賽銭箱へのコイン（3枚）</h3>
            <CoinDropSound
              coinCount={3}
              dropInterval={200}
              randomInterval={true}
              className="inline-block"
            >
              <div className="px-4 py-2 bg-yellow-500 text-white rounded-lg hover:bg-yellow-600 cursor-pointer">
                お賽銭を入れる
              </div>
            </CoinDropSound>
          </div>
        </div>
      </div>

      {/* 使用方法 */}
      <div className="bg-gray-50 rounded-lg p-6">
        <h2 className="text-lg font-semibold mb-4">使用方法</h2>
        <div className="space-y-2 text-sm text-gray-700">
          <p>1. 音響システムは自動的に初期化されます</p>
          <p>
            2.
            ブラウザの制限により、最初にユーザー操作（クリックなど）が必要です
          </p>
          <p>3. 音響ファイルが見つからない場合、自動的に合成音が生成されます</p>
          <p>4. 音量制御とミュート機能が利用できます</p>
          <p>5. 各音響効果は個別に音量調整可能です</p>
        </div>
      </div>
    </div>
  );
}

export default AudioDemo;
