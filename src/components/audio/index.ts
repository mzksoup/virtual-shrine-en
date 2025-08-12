/**
 * 音響システムコンポーネントのエクスポート
 * Audio system components exports
 */

export { AudioManager, useAudio } from "./AudioManager";
export { default as WaterSound } from "./WaterSound";
export { default as ClapSound } from "./ClapSound";
export { default as CoinDropSound } from "./CoinDropSound";
export { default as AudioControls } from "./AudioControls";

// 便利な再エクスポート
export { soundManager } from "@/lib/audio/soundManager";
export type {
  SoundType,
  AudioSettings,
  PlaySoundOptions,
  AudioContextState,
} from "@/types/audio";
