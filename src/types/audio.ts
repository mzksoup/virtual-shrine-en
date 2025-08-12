/**
 * 音響システム関連の型定義
 * Types for audio system and sound effects
 */

// 音響効果の種類
export enum SoundType {
  WATER_FLOW = "water_flow", // 水音
  CLAP = "clap", // 拍手音
  COIN_DROP = "coin_drop", // コイン落下音
  BELL = "bell", // 鈴の音
  AMBIENT = "ambient", // 環境音
}

// 音響設定
export interface AudioSettings {
  masterVolume: number; // 0-1
  soundEnabled: boolean;
  individualVolumes: Record<SoundType, number>;
}

// 音響ファイル情報
export interface SoundFile {
  type: SoundType;
  url: string;
  duration: number;
  preloaded: boolean;
}

// Web Audio API コンテキスト状態
export interface AudioContextState {
  context: AudioContext | null;
  isInitialized: boolean;
  isUserInteracted: boolean; // ユーザー操作済みフラグ
}

// 音響効果の再生オプション
export interface PlaySoundOptions {
  volume?: number;
  loop?: boolean;
  fadeIn?: number; // フェードイン時間（秒）
  fadeOut?: number; // フェードアウト時間（秒）
}
