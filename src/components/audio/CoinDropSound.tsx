/**
 * コイン落下音効果コンポーネント
 * Coin drop sound effect component
 */

"use client";

import React, { useCallback } from "react";
import { useAudio } from "./AudioManager";
import { SoundType } from "@/types/audio";

interface CoinDropSoundProps {
  children?: React.ReactNode;
  autoPlay?: boolean;
  volume?: number;
  coinCount?: number; // コイン数
  dropInterval?: number; // 落下間隔（ミリ秒）
  randomInterval?: boolean; // ランダム間隔
  className?: string;
}

export function CoinDropSound({
  children,
  autoPlay = false,
  volume = 1.0,
  coinCount = 1,
  dropInterval = 200,
  randomInterval = false,
  className,
}: CoinDropSoundProps) {
  const { playSound, isUserInteracted } = useAudio();

  // コイン落下音の再生
  const playCoinDropSound = useCallback(async () => {
    if (!isUserInteracted) {
      console.warn("Cannot play coin drop sound: user interaction required");
      return;
    }

    // 指定回数のコイン落下音を再生
    for (let i = 0; i < coinCount; i++) {
      // 音量を少しランダムに変化させて自然さを演出
      const randomVolume = volume * (0.8 + Math.random() * 0.4);

      await playSound(SoundType.COIN_DROP, { volume: randomVolume });

      // 最後のコインでない場合は間隔を空ける
      if (i < coinCount - 1) {
        const interval = randomInterval
          ? dropInterval * (0.5 + Math.random())
          : dropInterval;
        await new Promise((resolve) => setTimeout(resolve, interval));
      }
    }
  }, [
    playSound,
    isUserInteracted,
    volume,
    coinCount,
    dropInterval,
    randomInterval,
  ]);

  // 自動再生
  React.useEffect(() => {
    if (autoPlay && isUserInteracted) {
      playCoinDropSound();
    }
  }, [autoPlay, isUserInteracted, playCoinDropSound]);

  // 子要素がある場合はクリック可能な要素として表示
  if (children) {
    return (
      <div
        className={className}
        onClick={playCoinDropSound}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            playCoinDropSound();
          }
        }}
      >
        {children}
      </div>
    );
  }

  // 子要素がない場合は自動再生のみ
  return null;
}

export default CoinDropSound;
