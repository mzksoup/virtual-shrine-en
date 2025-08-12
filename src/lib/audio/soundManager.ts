/**
 * Web Audio API を使用した音響管理システム
 * Sound management system using Web Audio API
 */

import {
  SoundType,
  AudioSettings,
  AudioContextState,
  PlaySoundOptions,
  SoundFile,
} from "@/types/audio";

class SoundManager {
  private audioContext: AudioContext | null = null;
  private audioBuffers: Map<SoundType, AudioBuffer> = new Map();
  private gainNodes: Map<SoundType, GainNode> = new Map();
  private masterGainNode: GainNode | null = null;
  private isInitialized = false;
  private isUserInteracted = false;
  private settings: AudioSettings = {
    masterVolume: 0.7,
    soundEnabled: true,
    individualVolumes: {
      [SoundType.WATER_FLOW]: 0.8,
      [SoundType.CLAP]: 0.9,
      [SoundType.COIN_DROP]: 0.7,
      [SoundType.BELL]: 0.6,
      [SoundType.AMBIENT]: 0.5,
    },
  };

  // 音響ファイルの定義（実際のプロジェクトでは外部ファイルから読み込み）
  private soundFiles: Record<SoundType, SoundFile> = {
    [SoundType.WATER_FLOW]: {
      type: SoundType.WATER_FLOW,
      url: "/sounds/water-flow.mp3",
      duration: 2.0,
      preloaded: false,
    },
    [SoundType.CLAP]: {
      type: SoundType.CLAP,
      url: "/sounds/clap.mp3",
      duration: 0.5,
      preloaded: false,
    },
    [SoundType.COIN_DROP]: {
      type: SoundType.COIN_DROP,
      url: "/sounds/coin-drop.mp3",
      duration: 1.0,
      preloaded: false,
    },
    [SoundType.BELL]: {
      type: SoundType.BELL,
      url: "/sounds/bell.mp3",
      duration: 3.0,
      preloaded: false,
    },
    [SoundType.AMBIENT]: {
      type: SoundType.AMBIENT,
      url: "/sounds/ambient.mp3",
      duration: 10.0,
      preloaded: false,
    },
  };

  /**
   * 音響システムの初期化
   * Initialize audio system
   */
  async initialize(): Promise<void> {
    if (this.isInitialized) return;

    try {
      // AudioContextの作成
      this.audioContext = new (window.AudioContext ||
        (window as typeof window & { webkitAudioContext: typeof AudioContext })
          .webkitAudioContext)();

      // マスターゲインノードの作成
      this.masterGainNode = this.audioContext.createGain();
      this.masterGainNode.connect(this.audioContext.destination);
      this.masterGainNode.gain.value = this.settings.masterVolume;

      // 各音響効果用のゲインノードを作成
      Object.values(SoundType).forEach((soundType) => {
        if (this.audioContext) {
          const gainNode = this.audioContext.createGain();
          gainNode.connect(this.masterGainNode!);
          gainNode.gain.value = this.settings.individualVolumes[soundType];
          this.gainNodes.set(soundType, gainNode);
        }
      });

      this.isInitialized = true;
      console.log("Audio system initialized successfully");
    } catch (error) {
      console.error("Failed to initialize audio system:", error);
      throw error;
    }
  }

  /**
   * ユーザー操作による音響システムの有効化
   * Enable audio system after user interaction
   */
  async enableAfterUserInteraction(): Promise<void> {
    if (!this.audioContext || this.isUserInteracted) return;

    try {
      if (this.audioContext.state === "suspended") {
        await this.audioContext.resume();
      }
      this.isUserInteracted = true;
      console.log("Audio system enabled after user interaction");
    } catch (error) {
      console.error("Failed to enable audio after user interaction:", error);
    }
  }

  /**
   * 音響ファイルのプリロード
   * Preload audio files
   */
  async preloadSounds(soundTypes?: SoundType[]): Promise<void> {
    if (!this.audioContext) {
      throw new Error("Audio context not initialized");
    }

    const typesToLoad = soundTypes || Object.values(SoundType);
    const loadPromises = typesToLoad.map((soundType) =>
      this.loadSound(soundType)
    );

    try {
      await Promise.all(loadPromises);
      console.log("All sounds preloaded successfully");
    } catch (error) {
      console.error("Failed to preload some sounds:", error);
    }
  }

  /**
   * 個別音響ファイルの読み込み
   * Load individual sound file
   */
  private async loadSound(soundType: SoundType): Promise<void> {
    if (!this.audioContext) return;
    if (this.audioBuffers.has(soundType)) return;

    const soundFile = this.soundFiles[soundType];

    try {
      const response = await fetch(soundFile.url);
      if (!response.ok) {
        // 音響ファイルが見つからない場合は合成音を生成
        console.warn(
          `Sound file not found: ${soundFile.url}, generating synthetic sound`
        );
        const buffer = this.generateSyntheticSound(soundType);
        this.audioBuffers.set(soundType, buffer);
        soundFile.preloaded = true;
        return;
      }

      const arrayBuffer = await response.arrayBuffer();
      const audioBuffer = await this.audioContext.decodeAudioData(arrayBuffer);
      this.audioBuffers.set(soundType, audioBuffer);
      soundFile.preloaded = true;
    } catch (error) {
      console.warn(
        `Failed to load sound ${soundType}, generating synthetic sound:`,
        error
      );
      // フォールバック: 合成音を生成
      const buffer = this.generateSyntheticSound(soundType);
      this.audioBuffers.set(soundType, buffer);
      soundFile.preloaded = true;
    }
  }

  /**
   * 合成音の生成（音響ファイルが利用できない場合のフォールバック）
   * Generate synthetic sound as fallback
   */
  private generateSyntheticSound(soundType: SoundType): AudioBuffer {
    if (!this.audioContext) {
      throw new Error("Audio context not available");
    }

    const sampleRate = this.audioContext.sampleRate;
    let duration: number;
    let frequency: number;

    switch (soundType) {
      case SoundType.WATER_FLOW:
        duration = 2.0;
        frequency = 200;
        break;
      case SoundType.CLAP:
        duration = 0.1;
        frequency = 1000;
        break;
      case SoundType.COIN_DROP:
        duration = 0.5;
        frequency = 800;
        break;
      case SoundType.BELL:
        duration = 2.0;
        frequency = 440;
        break;
      case SoundType.AMBIENT:
        duration = 5.0;
        frequency = 100;
        break;
      default:
        duration = 1.0;
        frequency = 440;
    }

    const buffer = this.audioContext.createBuffer(
      1,
      sampleRate * duration,
      sampleRate
    );
    const channelData = buffer.getChannelData(0);

    // 簡単な合成音を生成
    for (let i = 0; i < channelData.length; i++) {
      const t = i / sampleRate;
      let sample = 0;

      switch (soundType) {
        case SoundType.WATER_FLOW:
          // ノイズベースの水音
          sample = (Math.random() - 0.5) * Math.exp(-t * 2) * 0.3;
          break;
        case SoundType.CLAP:
          // 短いノイズバースト
          sample = (Math.random() - 0.5) * Math.exp(-t * 50) * 0.8;
          break;
        case SoundType.COIN_DROP:
          // 減衰する金属音
          sample =
            Math.sin(2 * Math.PI * frequency * t) * Math.exp(-t * 5) * 0.5;
          break;
        case SoundType.BELL:
          // 鐘の音（複数の周波数）
          sample =
            (Math.sin(2 * Math.PI * frequency * t) +
              Math.sin(2 * Math.PI * frequency * 2 * t) * 0.5) *
            Math.exp(-t * 1) *
            0.3;
          break;
        case SoundType.AMBIENT:
          // 低周波の環境音
          sample = Math.sin(2 * Math.PI * frequency * t) * 0.1;
          break;
      }

      channelData[i] = sample;
    }

    return buffer;
  }
  /**
   * 音響効果の再生
   * Play sound effect
   */
  async playSound(
    soundType: SoundType,
    options: PlaySoundOptions = {}
  ): Promise<void> {
    if (
      !this.settings.soundEnabled ||
      !this.audioContext ||
      !this.isUserInteracted
    ) {
      return;
    }

    try {
      // 音響ファイルが読み込まれていない場合は読み込み
      if (!this.audioBuffers.has(soundType)) {
        await this.loadSound(soundType);
      }

      const buffer = this.audioBuffers.get(soundType);
      const gainNode = this.gainNodes.get(soundType);

      if (!buffer || !gainNode) {
        console.warn(`Sound ${soundType} not available`);
        return;
      }

      // AudioBufferSourceNodeの作成
      const source = this.audioContext.createBufferSource();
      source.buffer = buffer;

      // ボリューム設定
      const volume = options.volume ?? 1.0;
      gainNode.gain.setValueAtTime(
        this.settings.individualVolumes[soundType] * volume,
        this.audioContext.currentTime
      );

      // フェードイン効果
      if (options.fadeIn && options.fadeIn > 0) {
        gainNode.gain.setValueAtTime(0, this.audioContext.currentTime);
        gainNode.gain.linearRampToValueAtTime(
          this.settings.individualVolumes[soundType] * volume,
          this.audioContext.currentTime + options.fadeIn
        );
      }

      // フェードアウト効果
      if (options.fadeOut && options.fadeOut > 0) {
        const fadeStartTime =
          this.audioContext.currentTime + buffer.duration - options.fadeOut;
        gainNode.gain.setValueAtTime(
          this.settings.individualVolumes[soundType] * volume,
          fadeStartTime
        );
        gainNode.gain.linearRampToValueAtTime(
          0,
          fadeStartTime + options.fadeOut
        );
      }

      // ループ設定
      source.loop = options.loop ?? false;

      // 再生開始
      source.connect(gainNode);
      source.start();

      // ループでない場合は自動停止
      if (!source.loop) {
        source.stop(this.audioContext.currentTime + buffer.duration);
      }
    } catch (error) {
      console.error(`Failed to play sound ${soundType}:`, error);
    }
  }

  /**
   * 全ての音響効果を停止
   * Stop all sound effects
   */
  stopAllSounds(): void {
    // 実装上、個別のsourceを追跡していないため、
    // ゲインを0にして音を止める
    this.gainNodes.forEach((gainNode) => {
      if (this.audioContext) {
        gainNode.gain.setValueAtTime(0, this.audioContext.currentTime);
        gainNode.gain.linearRampToValueAtTime(
          0,
          this.audioContext.currentTime + 0.1
        );
      }
    });

    // 少し待ってから元の音量に戻す
    setTimeout(() => {
      this.gainNodes.forEach((gainNode, soundType) => {
        if (this.audioContext) {
          gainNode.gain.setValueAtTime(
            this.settings.individualVolumes[soundType],
            this.audioContext.currentTime
          );
        }
      });
    }, 200);
  }

  /**
   * マスター音量の設定
   * Set master volume
   */
  setMasterVolume(volume: number): void {
    this.settings.masterVolume = Math.max(0, Math.min(1, volume));

    if (this.masterGainNode && this.audioContext) {
      this.masterGainNode.gain.setValueAtTime(
        this.settings.masterVolume,
        this.audioContext.currentTime
      );
    }
  }

  /**
   * 個別音響効果の音量設定
   * Set individual sound volume
   */
  setSoundVolume(soundType: SoundType, volume: number): void {
    this.settings.individualVolumes[soundType] = Math.max(
      0,
      Math.min(1, volume)
    );

    const gainNode = this.gainNodes.get(soundType);
    if (gainNode && this.audioContext) {
      gainNode.gain.setValueAtTime(
        this.settings.individualVolumes[soundType],
        this.audioContext.currentTime
      );
    }
  }

  /**
   * 音響効果の有効/無効切り替え
   * Toggle sound enabled/disabled
   */
  setSoundEnabled(enabled: boolean): void {
    this.settings.soundEnabled = enabled;

    if (!enabled) {
      this.stopAllSounds();
    }
  }

  /**
   * ミュート/ミュート解除
   * Mute/unmute
   */
  setMuted(muted: boolean): void {
    if (this.masterGainNode && this.audioContext) {
      const targetVolume = muted ? 0 : this.settings.masterVolume;
      this.masterGainNode.gain.setValueAtTime(
        targetVolume,
        this.audioContext.currentTime
      );
    }
  }

  /**
   * 現在の設定を取得
   * Get current settings
   */
  getSettings(): AudioSettings {
    return { ...this.settings };
  }

  /**
   * 音響システムの状態を取得
   * Get audio system state
   */
  getState(): AudioContextState {
    return {
      context: this.audioContext,
      isInitialized: this.isInitialized,
      isUserInteracted: this.isUserInteracted,
    };
  }

  /**
   * リソースのクリーンアップ
   * Cleanup resources
   */
  dispose(): void {
    this.stopAllSounds();

    if (this.audioContext) {
      this.audioContext.close();
      this.audioContext = null;
    }

    this.audioBuffers.clear();
    this.gainNodes.clear();
    this.masterGainNode = null;
    this.isInitialized = false;
    this.isUserInteracted = false;
  }
}

// シングルトンインスタンス
export const soundManager = new SoundManager();
export default soundManager;
