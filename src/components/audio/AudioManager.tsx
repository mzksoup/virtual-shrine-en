/**
 * 音響システム管理コンポーネント
 * Audio system management component
 */

"use client";

import React, {
  createContext,
  useContext,
  useEffect,
  useState,
  useCallback,
} from "react";
import { soundManager } from "@/lib/audio/soundManager";
import { SoundType, AudioSettings, PlaySoundOptions } from "@/types/audio";

interface AudioContextType {
  isInitialized: boolean;
  isUserInteracted: boolean;
  settings: AudioSettings;
  playSound: (
    soundType: SoundType,
    options?: PlaySoundOptions
  ) => Promise<void>;
  stopAllSounds: () => void;
  setMasterVolume: (volume: number) => void;
  setSoundVolume: (soundType: SoundType, volume: number) => void;
  setSoundEnabled: (enabled: boolean) => void;
  setMuted: (muted: boolean) => void;
  initializeAudio: () => Promise<void>;
  enableAfterUserInteraction: () => Promise<void>;
}

const AudioContext = createContext<AudioContextType | null>(null);

interface AudioManagerProps {
  children: React.ReactNode;
  preloadSounds?: SoundType[];
  autoInitialize?: boolean;
}

export function AudioManager({
  children,
  preloadSounds = [SoundType.WATER_FLOW, SoundType.CLAP, SoundType.COIN_DROP],
  autoInitialize = true,
}: AudioManagerProps) {
  const [isInitialized, setIsInitialized] = useState(false);
  const [isUserInteracted, setIsUserInteracted] = useState(false);
  const [settings, setSettings] = useState<AudioSettings>(() =>
    soundManager.getSettings()
  );

  // 音響システムの初期化
  const initializeAudio = useCallback(async () => {
    try {
      await soundManager.initialize();
      setIsInitialized(true);

      // プリロード対象の音響ファイルを読み込み
      if (preloadSounds.length > 0) {
        await soundManager.preloadSounds(preloadSounds);
      }

      console.log("Audio system initialized in React component");
    } catch (error) {
      console.error("Failed to initialize audio system:", error);
    }
  }, [preloadSounds]);

  // ユーザー操作後の音響有効化
  const enableAfterUserInteraction = useCallback(async () => {
    try {
      await soundManager.enableAfterUserInteraction();
      setIsUserInteracted(true);
    } catch (error) {
      console.error("Failed to enable audio after user interaction:", error);
    }
  }, []);

  // 音響効果の再生
  const playSound = useCallback(
    async (soundType: SoundType, options?: PlaySoundOptions) => {
      await soundManager.playSound(soundType, options);
    },
    []
  );

  // 全音響効果の停止
  const stopAllSounds = useCallback(() => {
    soundManager.stopAllSounds();
  }, []);

  // マスター音量の設定
  const setMasterVolume = useCallback((volume: number) => {
    soundManager.setMasterVolume(volume);
    setSettings(soundManager.getSettings());
  }, []);

  // 個別音響効果の音量設定
  const setSoundVolume = useCallback((soundType: SoundType, volume: number) => {
    soundManager.setSoundVolume(soundType, volume);
    setSettings(soundManager.getSettings());
  }, []);

  // 音響効果の有効/無効切り替え
  const setSoundEnabled = useCallback((enabled: boolean) => {
    soundManager.setSoundEnabled(enabled);
    setSettings(soundManager.getSettings());
  }, []);

  // ミュート/ミュート解除
  const setMuted = useCallback((muted: boolean) => {
    soundManager.setMuted(muted);
  }, []);

  // 自動初期化
  useEffect(() => {
    if (autoInitialize && !isInitialized) {
      initializeAudio();
    }
  }, [autoInitialize, isInitialized, initializeAudio]);

  // ユーザー操作の検出
  useEffect(() => {
    if (!isUserInteracted) {
      const handleUserInteraction = () => {
        enableAfterUserInteraction();
        // イベントリスナーを削除
        document.removeEventListener("click", handleUserInteraction);
        document.removeEventListener("touchstart", handleUserInteraction);
        document.removeEventListener("keydown", handleUserInteraction);
      };

      document.addEventListener("click", handleUserInteraction);
      document.addEventListener("touchstart", handleUserInteraction);
      document.addEventListener("keydown", handleUserInteraction);

      return () => {
        document.removeEventListener("click", handleUserInteraction);
        document.removeEventListener("touchstart", handleUserInteraction);
        document.removeEventListener("keydown", handleUserInteraction);
      };
    }
  }, [isUserInteracted, enableAfterUserInteraction]);

  // クリーンアップ
  useEffect(() => {
    return () => {
      soundManager.dispose();
    };
  }, []);

  const contextValue: AudioContextType = {
    isInitialized,
    isUserInteracted,
    settings,
    playSound,
    stopAllSounds,
    setMasterVolume,
    setSoundVolume,
    setSoundEnabled,
    setMuted,
    initializeAudio,
    enableAfterUserInteraction,
  };

  return (
    <AudioContext.Provider value={contextValue}>
      {children}
    </AudioContext.Provider>
  );
}

// カスタムフック
export function useAudio() {
  const context = useContext(AudioContext);
  if (!context) {
    throw new Error("useAudio must be used within an AudioManager");
  }
  return context;
}

export default AudioManager;
