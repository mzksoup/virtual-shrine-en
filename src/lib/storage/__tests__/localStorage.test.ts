/**
 * LocalStorage管理のテスト
 * Tests for localStorage management utilities
 */

import {
  getStorageData,
  setStorageData,
  updateWishes,
  updateUserData,
  clearStorage,
  getStorageSize,
} from "../localStorage";
import { LocalStorageData, UserData } from "@/types/storage";
import { Wish } from "@/types/wish";
import { WishCategory } from "@/types/shrine";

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

// グローバルのlocalStorageをモックで置き換え
Object.defineProperty(window, "localStorage", {
  value: localStorageMock,
});

describe("localStorage utilities", () => {
  beforeEach(() => {
    localStorageMock.clear();
  });

  describe("getStorageData", () => {
    it("should return default data when no data exists", () => {
      const data = getStorageData();

      expect(data).toBeDefined();
      expect(data.user).toBeDefined();
      expect(data.wishes).toEqual([]);
      expect(data.settings).toBeDefined();
      expect(data.version).toBe("1.0.0");
    });

    it("should parse existing data correctly", () => {
      const testData: LocalStorageData = {
        user: {
          id: "test-user",
          visitCount: 5,
          lastVisit: new Date("2024-01-01"),
          firstVisit: new Date("2023-12-01"),
        },
        wishes: [],
        pledges: [],
        offerings: [],
        emas: [],
        mikujis: [],
        goshuin: [],
        settings: {
          soundEnabled: true,
          animationsEnabled: true,
          volume: 0.8,
          language: "ja",
        },
        version: "1.0.0",
      };

      localStorageMock.setItem("virtual_shrine_data", JSON.stringify(testData));

      const retrievedData = getStorageData();
      expect(retrievedData.user.id).toBe("test-user");
      expect(retrievedData.user.visitCount).toBe(5);
      expect(retrievedData.settings.volume).toBe(0.8);
    });
  });

  describe("setStorageData", () => {
    it("should save data to localStorage", () => {
      const testData = getStorageData();
      testData.user.visitCount = 10;

      setStorageData(testData);

      const saved = localStorageMock.getItem("virtual_shrine_data");
      expect(saved).toBeDefined();

      const parsed = JSON.parse(saved!);
      expect(parsed.user.visitCount).toBe(10);
    });
  });

  describe("updateWishes", () => {
    it("should update wishes in storage", () => {
      const testWish: Wish = {
        id: "wish-1",
        content: "健康でありますように",
        category: WishCategory.HEALTH,
        tags: ["健康", "家族"],
        createdAt: new Date(),
      };

      updateWishes([testWish]);

      const data = getStorageData();
      expect(data.wishes).toHaveLength(1);
      expect(data.wishes[0].content).toBe("健康でありますように");
    });
  });

  describe("updateUserData", () => {
    it("should update user data in storage", () => {
      const userData: UserData = {
        id: "updated-user",
        visitCount: 15,
        lastVisit: new Date(),
        firstVisit: new Date("2023-01-01"),
      };

      updateUserData(userData);

      const data = getStorageData();
      expect(data.user.id).toBe("updated-user");
      expect(data.user.visitCount).toBe(15);
    });
  });

  describe("clearStorage", () => {
    it("should clear all storage data", () => {
      // データを保存
      const testData = getStorageData();
      setStorageData(testData);

      // クリア
      clearStorage();

      // データが削除されていることを確認
      const saved = localStorageMock.getItem("virtual_shrine_data");
      expect(saved).toBeNull();
    });
  });

  describe("getStorageSize", () => {
    it("should return storage size", () => {
      const testData = getStorageData();
      setStorageData(testData);

      const size = getStorageSize();
      expect(size).toBeGreaterThan(0);
    });

    it("should return 0 when no data exists", () => {
      clearStorage();

      const size = getStorageSize();
      expect(size).toBe(0);
    });
  });
});
