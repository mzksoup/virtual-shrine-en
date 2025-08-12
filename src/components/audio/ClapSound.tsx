/**
 * 拍手音効果コンポーネント
 * Clap sound effect component
 */

"use client";

import React, { useCallback } from "react";
import { useAudio } from "./AudioManager";
import { SoundType } from "@/types/audio";

interface ClapSoundProps {
  children?: React.ReactNode;
  autoPlay?: boolean;
  volume?: number;
  clapCount?: number; // 拍手回数
  clapInterval?: number; // 拍手間隔（ミリ秒）
  className?: string;
}

export function ClapSound({
  children,
  autoPlay = false,
  volume = 1.0,
  clapCount = 1,
  clapInterval = 300,
  className,
}: ClapSoundProps) {
  const { playSound, isUserInteracted } = useAudio();

  // 拍手音の再生
  const playClapSound = useCallback(async () => {
    if (!isUserInteracted) {
      console.warn("Cannot play clap sound: user interaction required");
      return;
    }

    // 指定回数の拍手を再生
    for (let i = 0; i < clapCount; i++) {
      await playSound(SoundType.CLAP, { volume });

      // 最後の拍手でない場合は間隔を空ける
      if (i < clapCount - 1) {
        await new Promise((resolve) => setTimeout(resolve, clapInterval));
      }
    }
  }, [playSound, isUserInteracted, volume, clapCount, clapInterval]);

  // 自動再生
  React.useEffect(() => {
    if (autoPlay && isUserInteracted) {
      playClapSound();
    }
  }, [autoPlay, isUserInteracted, playClapSound]);

  // 子要素がある場合はクリック可能な要素として表示
  if (children) {
    return (
      <div
        className={className}
        onClick={playClapSound}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            playClapSound();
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

export default ClapSound;
