/**
 * 音響制御コンポーネント
 * Audio controls component
 */

"use client";

import React, { useState, useCallback, useRef, useEffect } from "react";
import { useAudio } from "./AudioManager";
import { SoundType } from "@/types/audio";

interface AudioControlsProps {
  className?: string;
  showIndividualControls?: boolean;
  compact?: boolean;
}

export function AudioControls({
  className = "",
  showIndividualControls = false,
  compact = false,
}: AudioControlsProps) {
  const {
    settings,
    setMasterVolume,
    setSoundVolume,
    setSoundEnabled,
    setMuted,
    isInitialized,
    isUserInteracted,
  } = useAudio();

  const [isMuted, setIsMutedState] = useState(false);
  const [showControls, setShowControls] = useState(false);
  const controlsRef = useRef<HTMLDivElement>(null);

  // ミュート切り替え
  const toggleMute = useCallback(() => {
    const newMutedState = !isMuted;
    setIsMutedState(newMutedState);
    setMuted(newMutedState);
  }, [isMuted, setMuted]);

  // 音響有効/無効切り替え
  const toggleSoundEnabled = useCallback(() => {
    setSoundEnabled(!settings.soundEnabled);
  }, [settings.soundEnabled, setSoundEnabled]);

  // マスター音量変更
  const handleMasterVolumeChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const volume = parseFloat(e.target.value);
      setMasterVolume(volume);
    },
    [setMasterVolume]
  );

  // 個別音量変更
  const handleIndividualVolumeChange = useCallback(
    (soundType: SoundType, volume: number) => {
      setSoundVolume(soundType, volume);
    },
    [setSoundVolume]
  );

  // 外部クリックでコントロールパネルを閉じる
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        controlsRef.current &&
        !controlsRef.current.contains(event.target as Node)
      ) {
        setShowControls(false);
      }
    };

    if (showControls) {
      document.addEventListener("mousedown", handleClickOutside);
      return () => {
        document.removeEventListener("mousedown", handleClickOutside);
      };
    }
  }, [showControls]);

  // 音響システムが初期化されていない場合は何も表示しない
  if (!isInitialized) {
    return null;
  }

  // コンパクト表示
  if (compact) {
    return (
      <div
        ref={controlsRef}
        className={`relative flex items-center gap-2 ${className}`}
      >
        {/* 音量制御ボタン */}
        <button
          onClick={() => setShowControls(!showControls)}
          className="p-2 rounded-full transition-colors bg-blue-100 text-blue-600 hover:bg-blue-200"
          title="音量制御"
        >
          🎚️
        </button>

        {/* ミュート機能ボタン */}
        <button
          onClick={toggleMute}
          className={`p-2 rounded-full transition-colors ${
            isMuted
              ? "bg-red-100 text-red-600 hover:bg-red-200"
              : "bg-gray-100 text-gray-600 hover:bg-gray-200"
          }`}
          title={isMuted ? "ミュート解除" : "ミュート"}
        >
          {isMuted ? "🔇" : "🔊"}
        </button>

        {/* 音量制御パネル（表示時） */}
        {showControls && (
          <div className="absolute top-12 right-0 bg-white rounded-lg shadow-lg p-4 min-w-64 z-50">
            <h4 className="text-sm font-medium text-gray-700 mb-3">音量制御</h4>

            {/* 音響有効/無効 */}
            <div className="mb-3">
              <button
                onClick={toggleSoundEnabled}
                className={`w-full px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                  settings.soundEnabled
                    ? "bg-blue-500 text-white hover:bg-blue-600"
                    : "bg-gray-300 text-gray-600 hover:bg-gray-400"
                }`}
              >
                {settings.soundEnabled ? "音響ON" : "音響OFF"}
              </button>
            </div>

            {/* マスター音量 */}
            <div className="mb-3">
              <label className="block text-xs text-gray-600 mb-1">
                マスター音量: {Math.round(settings.masterVolume * 100)}%
              </label>
              <input
                type="range"
                min="0"
                max="1"
                step="0.1"
                value={settings.masterVolume}
                onChange={handleMasterVolumeChange}
                className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer"
              />
            </div>

            {/* ユーザー操作状態の表示 */}
            {!isUserInteracted && (
              <div className="p-2 bg-yellow-50 border border-yellow-200 rounded text-xs text-yellow-800">
                🔔 音響を再生するには画面をクリックしてください
              </div>
            )}
          </div>
        )}
      </div>
    );
  }

  return (
    <div className={`bg-white rounded-lg shadow-md p-4 ${className}`}>
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold text-gray-800">音響設定</h3>
        <button
          onClick={() => setShowControls(!showControls)}
          className="text-gray-500 hover:text-gray-700"
        >
          {showControls ? "▼" : "▶"}
        </button>
      </div>

      {/* 基本制御 */}
      <div className="flex items-center gap-4 mb-4">
        <button
          onClick={toggleSoundEnabled}
          className={`px-4 py-2 rounded-lg font-medium transition-colors ${
            settings.soundEnabled
              ? "bg-blue-500 text-white hover:bg-blue-600"
              : "bg-gray-300 text-gray-600 hover:bg-gray-400"
          }`}
        >
          {settings.soundEnabled ? "音響ON" : "音響OFF"}
        </button>

        <button
          onClick={toggleMute}
          className={`px-4 py-2 rounded-lg font-medium transition-colors ${
            isMuted
              ? "bg-red-500 text-white hover:bg-red-600"
              : "bg-gray-300 text-gray-600 hover:bg-gray-400"
          }`}
        >
          {isMuted ? "ミュート中" : "ミュート"}
        </button>
      </div>

      {/* ユーザー操作状態の表示 */}
      {!isUserInteracted && (
        <div className="mb-4 p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
          <p className="text-sm text-yellow-800">
            🔔 音響を再生するには画面をクリックしてください
          </p>
        </div>
      )}

      {/* 詳細制御 */}
      {showControls && (
        <div className="space-y-4">
          {/* マスター音量 */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              マスター音量: {Math.round(settings.masterVolume * 100)}%
            </label>
            <input
              type="range"
              min="0"
              max="1"
              step="0.1"
              value={settings.masterVolume}
              onChange={handleMasterVolumeChange}
              className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer"
            />
          </div>

          {/* 個別音量制御 */}
          {showIndividualControls && (
            <div className="space-y-3">
              <h4 className="text-sm font-medium text-gray-700">
                個別音量設定
              </h4>

              {Object.entries(settings.individualVolumes).map(
                ([soundType, volume]) => (
                  <div key={soundType}>
                    <label className="block text-xs text-gray-600 mb-1">
                      {getSoundTypeLabel(soundType as SoundType)}:{" "}
                      {Math.round(volume * 100)}%
                    </label>
                    <input
                      type="range"
                      min="0"
                      max="1"
                      step="0.1"
                      value={volume}
                      onChange={(e) =>
                        handleIndividualVolumeChange(
                          soundType as SoundType,
                          parseFloat(e.target.value)
                        )
                      }
                      className="w-full h-1 bg-gray-200 rounded-lg appearance-none cursor-pointer"
                    />
                  </div>
                )
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

// 音響効果タイプのラベル取得
function getSoundTypeLabel(soundType: SoundType): string {
  switch (soundType) {
    case SoundType.WATER_FLOW:
      return "水音";
    case SoundType.CLAP:
      return "拍手音";
    case SoundType.COIN_DROP:
      return "コイン音";
    case SoundType.BELL:
      return "鈴の音";
    case SoundType.AMBIENT:
      return "環境音";
    default:
      return soundType;
  }
}

export default AudioControls;
