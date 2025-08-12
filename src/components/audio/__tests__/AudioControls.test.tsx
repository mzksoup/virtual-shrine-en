/**
 * AudioControls コンポーネントのテスト
 * AudioControls component tests
 */

import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { AudioControls } from "../AudioControls";
import { AudioManager } from "../AudioManager";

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

(global as typeof global & { AudioContext: unknown }).AudioContext = vi.fn(
  () => mockAudioContext
);
global.fetch = vi.fn(() => Promise.reject(new Error("Sound file not found")));

describe("AudioControls", () => {
  const renderWithAudioManager = (component: React.ReactElement) => {
    return render(
      <AudioManager autoInitialize={true}>{component}</AudioManager>
    );
  };

  describe("コンパクト表示", () => {
    it("音量制御とミュート機能の2つのボタンが表示される", () => {
      renderWithAudioManager(<AudioControls compact={true} />);

      // 音量制御ボタン（🎚️アイコン）
      const volumeButton = screen.getByTitle("音量制御");
      expect(volumeButton).toBeInTheDocument();
      expect(volumeButton).toHaveTextContent("🎚️");

      // ミュート機能ボタン（🔊アイコン）
      const muteButton = screen.getByTitle("ミュート");
      expect(muteButton).toBeInTheDocument();
      expect(muteButton).toHaveTextContent("🔊");
    });

    it("音量制御ボタンをクリックすると音量パネルが表示される", () => {
      renderWithAudioManager(<AudioControls compact={true} />);

      const volumeButton = screen.getByTitle("音量制御");
      fireEvent.click(volumeButton);

      // 音量制御パネルが表示される
      expect(screen.getByText("音量制御")).toBeInTheDocument();
      expect(screen.getByText("マスター音量:")).toBeInTheDocument();
    });

    it("ミュートボタンをクリックするとアイコンが変わる", () => {
      renderWithAudioManager(<AudioControls compact={true} />);

      const muteButton = screen.getByTitle("ミュート");
      expect(muteButton).toHaveTextContent("🔊");

      fireEvent.click(muteButton);

      // ミュート状態になるとアイコンとタイトルが変わる
      expect(screen.getByTitle("ミュート解除")).toBeInTheDocument();
      expect(screen.getByTitle("ミュート解除")).toHaveTextContent("🔇");
    });
  });

  describe("通常表示", () => {
    it("音響設定パネルが表示される", () => {
      renderWithAudioManager(<AudioControls compact={false} />);

      expect(screen.getByText("音響設定")).toBeInTheDocument();
      expect(screen.getByText("音響ON")).toBeInTheDocument();
      expect(screen.getByText("ミュート")).toBeInTheDocument();
    });

    it("詳細制御を展開できる", () => {
      renderWithAudioManager(<AudioControls compact={false} />);

      const expandButton = screen.getByText("▶");
      fireEvent.click(expandButton);

      expect(screen.getByText("マスター音量:")).toBeInTheDocument();
    });
  });
});
