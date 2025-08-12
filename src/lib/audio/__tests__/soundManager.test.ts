/**
 * 音響管理システムのテスト
 * Sound manager system tests
 */

import { describe, it, expect, beforeEach, vi } from "vitest";
import { soundManager } from "../soundManager";
import { SoundType } from "@/types/audio";

// Web Audio API のモック
const mockAudioContext = {
  createGain: vi.fn(() => ({
    connect: vi.fn(),
    gain: {
      value: 0,
      setValueAtTime: vi.fn(),
      linearRampToValueAtTime: vi.fn(),
    },
  })),
  createBufferSource: vi.fn(() => ({
    connect: vi.fn(),
    start: vi.fn(),
    stop: vi.fn(),
    buffer: null,
    loop: false,
  })),
  createBuffer: vi.fn(() => ({
    getChannelData: vi.fn(() => new Float32Array(1024)),
  })),
  decodeAudioData: vi.fn(() =>
    Promise.resolve({
      duration: 1.0,
      getChannelData: vi.fn(() => new Float32Array(1024)),
    })
  ),
  destination: {},
  sampleRate: 44100,
  currentTime: 0,
  state: "running",
  resume: vi.fn(() => Promise.resolve()),
  close: vi.fn(() => Promise.resolve()),
};

// グローバルなAudioContextのモック
(global as typeof global & { AudioContext: unknown }).AudioContext = vi.fn(
  () => mockAudioContext
);
(global as typeof global & { webkitAudioContext: unknown }).webkitAudioContext =
  vi.fn(() => mockAudioContext);

// fetchのモック
global.fetch = vi.fn(() => Promise.reject(new Error("Sound file not found")));

describe("SoundManager", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    // soundManagerの状態をリセット
    soundManager.dispose();
  });

  describe("初期化", () => {
    it("音響システムが正常に初期化される", async () => {
      await soundManager.initialize();
      const state = soundManager.getState();

      expect(state.isInitialized).toBe(true);
      expect(state.context).toBeTruthy();
      expect(mockAudioContext.createGain).toHaveBeenCalled();
    });

    it("重複初期化が防がれる", async () => {
      await soundManager.initialize();
      await soundManager.initialize();

      // AudioContextは一度だけ作成される
      expect(AudioContext).toHaveBeenCalledTimes(1);
    });
  });

  describe("音響効果の再生", () => {
    beforeEach(async () => {
      await soundManager.initialize();
      await soundManager.enableAfterUserInteraction();
    });

    it("水音が再生される", async () => {
      await soundManager.playSound(SoundType.WATER_FLOW);

      expect(mockAudioContext.createBufferSource).toHaveBeenCalled();
    });

    it("拍手音が再生される", async () => {
      await soundManager.playSound(SoundType.CLAP);

      expect(mockAudioContext.createBufferSource).toHaveBeenCalled();
    });

    it("コイン落下音が再生される", async () => {
      await soundManager.playSound(SoundType.COIN_DROP);

      expect(mockAudioContext.createBufferSource).toHaveBeenCalled();
    });

    it("音量オプションが適用される", async () => {
      const mockGainNode = mockAudioContext.createGain();

      await soundManager.playSound(SoundType.WATER_FLOW, { volume: 0.5 });

      expect(mockGainNode.gain.setValueAtTime).toHaveBeenCalled();
    });

    it("ループオプションが適用される", async () => {
      const mockSource = mockAudioContext.createBufferSource();

      await soundManager.playSound(SoundType.AMBIENT, { loop: true });

      expect(mockSource.loop).toBe(true);
    });
  });

  describe("音量制御", () => {
    beforeEach(async () => {
      await soundManager.initialize();
    });

    it("マスター音量が設定される", () => {
      soundManager.setMasterVolume(0.5);
      const settings = soundManager.getSettings();

      expect(settings.masterVolume).toBe(0.5);
    });

    it("個別音響効果の音量が設定される", () => {
      soundManager.setSoundVolume(SoundType.WATER_FLOW, 0.3);
      const settings = soundManager.getSettings();

      expect(settings.individualVolumes[SoundType.WATER_FLOW]).toBe(0.3);
    });

    it("音量範囲が制限される", () => {
      soundManager.setMasterVolume(1.5); // 1を超える値
      soundManager.setSoundVolume(SoundType.CLAP, -0.1); // 負の値

      const settings = soundManager.getSettings();
      expect(settings.masterVolume).toBe(1);
      expect(settings.individualVolumes[SoundType.CLAP]).toBe(0);
    });
  });

  describe("ミュート機能", () => {
    beforeEach(async () => {
      await soundManager.initialize();
    });

    it("ミュートが適用される", () => {
      const mockGainNode = mockAudioContext.createGain();

      soundManager.setMuted(true);

      expect(mockGainNode.gain.setValueAtTime).toHaveBeenCalledWith(
        0,
        expect.any(Number)
      );
    });

    it("ミュート解除が適用される", () => {
      const mockGainNode = mockAudioContext.createGain();
      soundManager.setMasterVolume(0.7);

      soundManager.setMuted(false);

      expect(mockGainNode.gain.setValueAtTime).toHaveBeenCalledWith(
        0.7,
        expect.any(Number)
      );
    });
  });

  describe("音響有効/無効", () => {
    beforeEach(async () => {
      await soundManager.initialize();
      await soundManager.enableAfterUserInteraction();
    });

    it("音響無効時は音が再生されない", async () => {
      soundManager.setSoundEnabled(false);

      await soundManager.playSound(SoundType.WATER_FLOW);

      expect(mockAudioContext.createBufferSource).not.toHaveBeenCalled();
    });

    it("音響有効時は音が再生される", async () => {
      soundManager.setSoundEnabled(true);

      await soundManager.playSound(SoundType.WATER_FLOW);

      expect(mockAudioContext.createBufferSource).toHaveBeenCalled();
    });
  });

  describe("ユーザー操作要件", () => {
    beforeEach(async () => {
      await soundManager.initialize();
    });

    it("ユーザー操作前は音が再生されない", async () => {
      await soundManager.playSound(SoundType.WATER_FLOW);

      expect(mockAudioContext.createBufferSource).not.toHaveBeenCalled();
    });

    it("ユーザー操作後は音が再生される", async () => {
      await soundManager.enableAfterUserInteraction();

      await soundManager.playSound(SoundType.WATER_FLOW);

      expect(mockAudioContext.createBufferSource).toHaveBeenCalled();
    });
  });

  describe("合成音生成", () => {
    beforeEach(async () => {
      await soundManager.initialize();
      await soundManager.enableAfterUserInteraction();
    });

    it("音響ファイルが見つからない場合に合成音が生成される", async () => {
      // fetchが失敗するようにモック設定済み
      await soundManager.playSound(SoundType.WATER_FLOW);

      expect(mockAudioContext.createBuffer).toHaveBeenCalled();
      expect(mockAudioContext.createBufferSource).toHaveBeenCalled();
    });
  });

  describe("リソース管理", () => {
    it("disposeでリソースがクリーンアップされる", async () => {
      await soundManager.initialize();

      soundManager.dispose();

      expect(mockAudioContext.close).toHaveBeenCalled();

      const state = soundManager.getState();
      expect(state.isInitialized).toBe(false);
      expect(state.context).toBeNull();
    });
  });
});
