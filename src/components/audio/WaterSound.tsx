/**
 * 水音効果コンポーネント
 * Water sound effect component
 */

"use client";

import React, { useCallback } from "react";
import { useAudio } from "./AudioManager";
import { SoundType } from "@/types/audio";

interface WaterSoundProps {
  children?: React.ReactNode;
  autoPlay?: boolean;
  volume?: number;
  fadeIn?: number;
  fadeOut?: number;
  className?: string;
}

export function WaterSound({
  children,
  autoPlay = false,
  volume = 1.0,
  fadeIn = 0.5,
  fadeOut = 0.5,
  className,
}: WaterSoundProps) {
  const { playSound, isUserInteracted } = useAudio();

  // 水音の再生
  const playWaterSound = useCallback(async () => {
    if (!isUserInteracted) {
      console.warn("Cannot play water sound: user interaction required");
      return;
    }

    await playSound(SoundType.WATER_FLOW, {
      volume,
      fadeIn,
      fadeOut,
    });
  }, [playSound, isUserInteracted, volume, fadeIn, fadeOut]);

  // 自動再生
  React.useEffect(() => {
    if (autoPlay && isUserInteracted) {
      playWaterSound();
    }
  }, [autoPlay, isUserInteracted, playWaterSound]);

  // 子要素がある場合はクリック可能な要素として表示
  if (children) {
    return (
      <div
        className={className}
        onClick={playWaterSound}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            playWaterSound();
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

export default WaterSound;
