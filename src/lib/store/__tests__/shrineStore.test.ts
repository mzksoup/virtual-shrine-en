/**
 * Zustandストアのテスト
 * Tests for the main Zustand store
 */

import { renderHook, act } from "@testing-library/react";
import { useShrineStore } from "../shrineStore";
import { ShrineFlowState, WishCategory } from "@/types/shrine";
import { Wish } from "@/types/wish";

// LocalStorageのモック
const localStorageMock = (() => {
  let store: Record<string, string> = {};

  return {
    getItem: (key: string) => store[key] || null,
    setItem: (key: string, value: string) => {
      store[key] = value;
    },
    removeItem: (key: string) => {
      delete store[key];
    },
    clear: () => {
      store = {};
    },
  };
})();

Object.defineProperty(window, "localStorage", {
  value: localStorageMock,
});

describe("useShrineStore", () => {
  beforeEach(() => {
    localStorageMock.clear();
    // ストアをリセット
    useShrineStore.getState().resetFlow();
    useShrineStore.getState().clearCurrentSession();
    useShrineStore.getState().clearHistory();
  });

  describe("Flow management", () => {
    it("should start with TORII flow", () => {
      const { result } = renderHook(() => useShrineStore());

      expect(result.current.currentFlow).toBe(ShrineFlowState.TORII);
    });

    it("should advance to next flow", () => {
      const { result } = renderHook(() => useShrineStore());

      act(() => {
        result.current.nextFlow();
      });

      expect(result.current.currentFlow).toBe(ShrineFlowState.TEMIZUYA);
    });

    it("should reset flow to TORII", () => {
      const { result } = renderHook(() => useShrineStore());

      act(() => {
        result.current.setCurrentFlow(ShrineFlowState.HAIDEN);
        result.current.resetFlow();
      });

      expect(result.current.currentFlow).toBe(ShrineFlowState.TORII);
    });
  });

  describe("Worship state management", () => {
    it("should track bow count", () => {
      const { result } = renderHook(() => useShrineStore());

      act(() => {
        result.current.bow();
        result.current.bow();
      });

      expect(result.current.worshipState.bowCount).toBe(2);
    });

    it("should track clap count", () => {
      const { result } = renderHook(() => useShrineStore());

      act(() => {
        result.current.clap();
        result.current.clap();
      });

      expect(result.current.worshipState.clapCount).toBe(2);
    });

    it("should complete worship", () => {
      const { result } = renderHook(() => useShrineStore());

      act(() => {
        result.current.completeWorship();
      });

      expect(result.current.worshipState.isCompleted).toBe(true);
    });

    it("should reset worship state", () => {
      const { result } = renderHook(() => useShrineStore());

      act(() => {
        result.current.bow();
        result.current.clap();
        result.current.completeWorship();
        result.current.resetWorshipState();
      });

      expect(result.current.worshipState.bowCount).toBe(0);
      expect(result.current.worshipState.clapCount).toBe(0);
      expect(result.current.worshipState.isCompleted).toBe(false);
    });
  });

  describe("Temizuya state management", () => {
    it("should activate ladle", () => {
      const { result } = renderHook(() => useShrineStore());

      act(() => {
        result.current.activateLadle();
      });

      expect(result.current.temizuyaState.isLadleActive).toBe(true);
    });

    it("should start water flow", () => {
      const { result } = renderHook(() => useShrineStore());

      act(() => {
        result.current.startWaterFlow();
      });

      expect(result.current.temizuyaState.waterFlowActive).toBe(true);
    });

    it("should complete temizuya", () => {
      const { result } = renderHook(() => useShrineStore());

      act(() => {
        result.current.completeTemizuya();
      });

      expect(result.current.temizuyaState.isCompleted).toBe(true);
    });
  });

  describe("Session management", () => {
    it("should set current wish", () => {
      const { result } = renderHook(() => useShrineStore());

      const testWish: Wish = {
        id: "wish-1",
        content: "健康でありますように",
        category: WishCategory.HEALTH,
        tags: ["健康"],
        createdAt: new Date(),
      };

      act(() => {
        result.current.setCurrentWish(testWish);
      });

      expect(result.current.currentSession.wish).toEqual(testWish);
    });

    it("should clear current session", () => {
      const { result } = renderHook(() => useShrineStore());

      const testWish: Wish = {
        id: "wish-1",
        content: "健康でありますように",
        category: WishCategory.HEALTH,
        tags: ["健康"],
        createdAt: new Date(),
      };

      act(() => {
        result.current.setCurrentWish(testWish);
        result.current.clearCurrentSession();
      });

      expect(result.current.currentSession.wish).toBeNull();
    });
  });

  describe("User data management", () => {
    it("should increment visit count", () => {
      const { result } = renderHook(() => useShrineStore());
      const initialCount = result.current.user.visitCount;

      act(() => {
        result.current.incrementVisitCount();
      });

      expect(result.current.user.visitCount).toBe(initialCount + 1);
    });

    it("should update user settings", () => {
      const { result } = renderHook(() => useShrineStore());

      act(() => {
        result.current.updateUserSettings({ soundEnabled: false, volume: 0.5 });
      });

      expect(result.current.settings.soundEnabled).toBe(false);
      expect(result.current.settings.volume).toBe(0.5);
    });
  });

  describe("Loading and error states", () => {
    it("should set loading state", () => {
      const { result } = renderHook(() => useShrineStore());

      act(() => {
        result.current.setLoading("ai", true);
      });

      expect(result.current.loading.ai).toBe(true);
    });

    it("should set error state", () => {
      const { result } = renderHook(() => useShrineStore());

      act(() => {
        result.current.setError("storage", "テストエラー");
      });

      expect(result.current.errors.storage).toBe("テストエラー");
    });

    it("should clear all errors", () => {
      const { result } = renderHook(() => useShrineStore());

      act(() => {
        result.current.setError("ai", "AIエラー");
        result.current.setError("storage", "ストレージエラー");
        result.current.clearErrors();
      });

      expect(result.current.errors.ai).toBeNull();
      expect(result.current.errors.storage).toBeNull();
    });
  });
});
