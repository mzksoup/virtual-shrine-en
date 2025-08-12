/**
 * 拝殿画面
 * Haiden (worship hall) page
 */

"use client";

import { useState } from "react";
import { ClapSound, AudioControls } from "@/components/audio";

export default function HaidenPage() {
  const [worshipStep, setWorshipStep] = useState(0);
  const worshipSteps = [
    { action: "一拝", description: "深くお辞儀をします", emoji: "🙇‍♂️" },
    { action: "二拝", description: "もう一度深くお辞儀をします", emoji: "🙇‍♂️" },
    {
      action: "二拍手",
      description: "2回拍手をします",
      emoji: "👏",
      isClap: true,
    },
    { action: "一拝", description: "最後に深くお辞儀をします", emoji: "🙇‍♂️" },
  ];

  const handleStepComplete = () => {
    if (worshipStep < worshipSteps.length - 1) {
      setWorshipStep(worshipStep + 1);
    } else {
      // 参拝完了
      alert("参拝が完了しました！願い事を入力してください。");
    }
  };

  const currentStep = worshipSteps[worshipStep];

  return (
    <div className="min-h-screen bg-gradient-to-b from-amber-50 to-amber-100">
      <div className="container mx-auto px-4 py-8">
        {/* 音響制御（コンパクト表示） */}
        <div className="fixed top-4 right-4 z-10">
          <AudioControls compact={true} />
        </div>

        <h1 className="text-3xl font-bold text-center text-gray-800 mb-8">
          拝殿
        </h1>

        <div className="max-w-2xl mx-auto text-center space-y-8">
          <p className="text-gray-600 mb-8">二拝二拍手一拝の作法で参拝します</p>

          {/* 進捗表示 */}
          <div className="bg-white rounded-lg shadow-lg p-6">
            <div className="flex justify-center space-x-2 mb-6">
              {worshipSteps.map((_, index) => (
                <div
                  key={index}
                  className={`w-3 h-3 rounded-full ${
                    index <= worshipStep ? "bg-amber-500" : "bg-gray-300"
                  }`}
                />
              ))}
            </div>

            <div className="text-6xl mb-4">{currentStep.emoji}</div>
            <h2 className="text-2xl font-semibold text-gray-800 mb-2">
              {currentStep.action}
            </h2>
            <p className="text-gray-600 mb-6">{currentStep.description}</p>

            {/* アクションボタン */}
            {currentStep.isClap ? (
              <ClapSound
                clapCount={2}
                clapInterval={300}
                volume={0.9}
                className="inline-block"
              >
                <div
                  className="px-8 py-4 bg-amber-500 text-white rounded-full hover:bg-amber-600 transition-colors cursor-pointer text-lg font-medium"
                  onClick={handleStepComplete}
                >
                  二拍手する
                </div>
              </ClapSound>
            ) : (
              <button
                onClick={handleStepComplete}
                className="px-8 py-4 bg-amber-500 text-white rounded-full hover:bg-amber-600 transition-colors text-lg font-medium"
              >
                {currentStep.action}を行う
              </button>
            )}
          </div>

          {/* 作法の説明 */}
          <div className="bg-white/80 rounded-lg p-6">
            <h3 className="text-lg font-semibold text-gray-800 mb-4">
              参拝作法について
            </h3>
            <div className="space-y-2 text-sm text-gray-700 text-left">
              <p>
                <strong>二拝二拍手一拝</strong>は神社参拝の基本作法です
              </p>
              <p>
                • <strong>拝</strong>：腰を90度に曲げて深くお辞儀
              </p>
              <p>
                • <strong>拍手</strong>：胸の前で両手を合わせて音を立てる
              </p>
              <p>• 拍手の際は右手を少し下にずらすのが正式</p>
              <p>• 心を込めて行うことが大切です</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
