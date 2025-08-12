/**
 * LocalStorage管理ユーティリティ
 * LocalStorage management utilities
 */

import {
  LocalStorageData,
  UserData,
  AppSettings,
  STORAGE_KEYS,
} from "@/types/storage";
import {
  Wish,
  Pledge,
  Offering,
  DigitalEma,
  GoEnMikuji,
  Goshuin,
} from "@/types/wish";
import { WishCategory } from "@/types/shrine";

// デフォルトユーザーデータ
const createDefaultUserData = (): UserData => ({
  id: `user_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
  visitCount: 0,
  lastVisit: new Date(),
  firstVisit: new Date(),
});

// デフォルト設定
const createDefaultSettings = (): AppSettings => ({
  soundEnabled: true,
  animationsEnabled: true,
  volume: 0.7,
  language: "ja",
});

// デフォルトデータ構造
const createDefaultData = (): LocalStorageData => ({
  user: createDefaultUserData(),
  wishes: [],
  pledges: [],
  offerings: [],
  emas: [],
  mikujis: [],
  goshuin: [],
  settings: createDefaultSettings(),
  version: "1.0.0",
});

/**
 * LocalStorageからデータを取得
 */
export const getStorageData = (): LocalStorageData => {
  try {
    if (typeof window === "undefined") {
      return createDefaultData();
    }

    const stored = localStorage.getItem(STORAGE_KEYS.MAIN_DATA);
    if (!stored) {
      const defaultData = createDefaultData();
      setStorageData(defaultData);
      return defaultData;
    }

    const parsed = JSON.parse(stored);

    // 日付文字列をDateオブジェクトに変換
    const convertDates = (data: Record<string, unknown>): LocalStorageData => ({
      user: {
        id: (data.user as Record<string, unknown>).id as string,
        visitCount: (data.user as Record<string, unknown>).visitCount as number,
        lastVisit: new Date(
          (data.user as Record<string, unknown>).lastVisit as string
        ),
        firstVisit: new Date(
          (data.user as Record<string, unknown>).firstVisit as string
        ),
      },
      settings: data.settings as AppSettings,
      version: data.version as string,
      wishes: (data.wishes as Record<string, unknown>[]).map((wish) => ({
        id: wish.id as string,
        content: wish.content as string,
        category: wish.category as WishCategory,
        tags: wish.tags as string[],
        createdAt: new Date(wish.createdAt as string),
      })),
      pledges: (data.pledges as Record<string, unknown>[]).map((pledge) => ({
        id: pledge.id as string,
        wishId: pledge.wishId as string,
        content: pledge.content as string,
        template: pledge.template as string,
        isCompleted: pledge.isCompleted as boolean,
        createdAt: new Date(pledge.createdAt as string),
        dueDate: new Date(pledge.dueDate as string),
      })),
      offerings: (data.offerings as Record<string, unknown>[]).map(
        (offering) => ({
          id: offering.id as string,
          wishId: offering.wishId as string,
          amount: offering.amount as number,
          isReal: offering.isReal as boolean,
          createdAt: new Date(offering.createdAt as string),
        })
      ),
      emas: (data.emas as Record<string, unknown>[]).map((ema) => {
        const emaWish = ema.wish as Record<string, unknown>;
        const emaPledge = ema.pledge as Record<string, unknown>;
        const emaOffering = ema.offering as Record<string, unknown>;
        return {
          id: ema.id as string,
          imageUrl: ema.imageUrl as string | undefined,
          createdAt: new Date(ema.createdAt as string),
          wish: {
            id: emaWish.id as string,
            content: emaWish.content as string,
            category: emaWish.category as WishCategory,
            tags: emaWish.tags as string[],
            createdAt: new Date(emaWish.createdAt as string),
          },
          pledge: {
            id: emaPledge.id as string,
            wishId: emaPledge.wishId as string,
            content: emaPledge.content as string,
            template: emaPledge.template as string,
            isCompleted: emaPledge.isCompleted as boolean,
            createdAt: new Date(emaPledge.createdAt as string),
            dueDate: new Date(emaPledge.dueDate as string),
          },
          offering: {
            id: emaOffering.id as string,
            wishId: emaOffering.wishId as string,
            amount: emaOffering.amount as number,
            isReal: emaOffering.isReal as boolean,
            createdAt: new Date(emaOffering.createdAt as string),
          },
        };
      }),
      mikujis: (data.mikujis as Record<string, unknown>[]).map((mikuji) => ({
        id: mikuji.id as string,
        wishCategory: mikuji.wishCategory as WishCategory,
        advice: mikuji.advice as string,
        npoCategory: mikuji.npoCategory as string,
        createdAt: new Date(mikuji.createdAt as string),
      })),
      goshuin: (data.goshuin as Record<string, unknown>[]).map((entry) => {
        const entryEma = entry.ema as Record<string, unknown>;
        const entryMikuji = entry.mikuji as Record<string, unknown>;
        const entryEmaWish = entryEma.wish as Record<string, unknown>;
        const entryEmaPledge = entryEma.pledge as Record<string, unknown>;
        const entryEmaOffering = entryEma.offering as Record<string, unknown>;

        return {
          id: entry.id as string,
          visitNumber: entry.visitNumber as number,
          createdAt: new Date(entry.createdAt as string),
          ema: {
            id: entryEma.id as string,
            imageUrl: entryEma.imageUrl as string | undefined,
            createdAt: new Date(entryEma.createdAt as string),
            wish: {
              id: entryEmaWish.id as string,
              content: entryEmaWish.content as string,
              category: entryEmaWish.category as WishCategory,
              tags: entryEmaWish.tags as string[],
              createdAt: new Date(entryEmaWish.createdAt as string),
            },
            pledge: {
              id: entryEmaPledge.id as string,
              wishId: entryEmaPledge.wishId as string,
              content: entryEmaPledge.content as string,
              template: entryEmaPledge.template as string,
              isCompleted: entryEmaPledge.isCompleted as boolean,
              createdAt: new Date(entryEmaPledge.createdAt as string),
              dueDate: new Date(entryEmaPledge.dueDate as string),
            },
            offering: {
              id: entryEmaOffering.id as string,
              wishId: entryEmaOffering.wishId as string,
              amount: entryEmaOffering.amount as number,
              isReal: entryEmaOffering.isReal as boolean,
              createdAt: new Date(entryEmaOffering.createdAt as string),
            },
          },
          mikuji: {
            id: entryMikuji.id as string,
            wishCategory: entryMikuji.wishCategory as WishCategory,
            advice: entryMikuji.advice as string,
            npoCategory: entryMikuji.npoCategory as string,
            createdAt: new Date(entryMikuji.createdAt as string),
          },
        };
      }),
    });

    return convertDates(parsed);
  } catch (error) {
    console.error("Error loading storage data:", error);
    const defaultData = createDefaultData();
    setStorageData(defaultData);
    return defaultData;
  }
};

/**
 * LocalStorageにデータを保存
 */
export const setStorageData = (data: LocalStorageData): void => {
  try {
    if (typeof window === "undefined") return;

    localStorage.setItem(STORAGE_KEYS.MAIN_DATA, JSON.stringify(data));
  } catch (error) {
    console.error("Error saving storage data:", error);
    // ストレージ容量制限の場合、古いデータを削除
    if (error instanceof DOMException && error.code === 22) {
      clearOldData();
      try {
        localStorage.setItem(STORAGE_KEYS.MAIN_DATA, JSON.stringify(data));
      } catch (retryError) {
        console.error("Failed to save data after cleanup:", retryError);
      }
    }
  }
};

/**
 * 古いデータをクリア（容量制限対策）
 */
const clearOldData = (): void => {
  try {
    const data = getStorageData();
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    // 30日以上古いデータを削除
    const cleanedData: LocalStorageData = {
      ...data,
      wishes: data.wishes.filter((wish) => wish.createdAt > thirtyDaysAgo),
      pledges: data.pledges.filter(
        (pledge) => pledge.createdAt > thirtyDaysAgo
      ),
      offerings: data.offerings.filter(
        (offering) => offering.createdAt > thirtyDaysAgo
      ),
      emas: data.emas.filter((ema) => ema.createdAt > thirtyDaysAgo),
      mikujis: data.mikujis.filter(
        (mikuji) => mikuji.createdAt > thirtyDaysAgo
      ),
      goshuin: data.goshuin.filter((entry) => entry.createdAt > thirtyDaysAgo),
    };

    setStorageData(cleanedData);
  } catch (error) {
    console.error("Error clearing old data:", error);
  }
};

/**
 * 特定のデータタイプを更新
 */
export const updateWishes = (wishes: Wish[]): void => {
  const data = getStorageData();
  setStorageData({ ...data, wishes });
};

export const updatePledges = (pledges: Pledge[]): void => {
  const data = getStorageData();
  setStorageData({ ...data, pledges });
};

export const updateOfferings = (offerings: Offering[]): void => {
  const data = getStorageData();
  setStorageData({ ...data, offerings });
};

export const updateEmas = (emas: DigitalEma[]): void => {
  const data = getStorageData();
  setStorageData({ ...data, emas });
};

export const updateMikujis = (mikujis: GoEnMikuji[]): void => {
  const data = getStorageData();
  setStorageData({ ...data, mikujis });
};

export const updateGoshuin = (goshuin: Goshuin[]): void => {
  const data = getStorageData();
  setStorageData({ ...data, goshuin });
};

export const updateUserData = (user: UserData): void => {
  const data = getStorageData();
  setStorageData({ ...data, user });
};

export const updateSettings = (settings: AppSettings): void => {
  const data = getStorageData();
  setStorageData({ ...data, settings });
};

/**
 * ストレージをクリア
 */
export const clearStorage = (): void => {
  try {
    if (typeof window === "undefined") return;
    localStorage.removeItem(STORAGE_KEYS.MAIN_DATA);
  } catch (error) {
    console.error("Error clearing storage:", error);
  }
};

/**
 * ストレージ使用量を取得（概算）
 */
export const getStorageSize = (): number => {
  try {
    if (typeof window === "undefined") return 0;

    const data = localStorage.getItem(STORAGE_KEYS.MAIN_DATA);
    return data ? new Blob([data]).size : 0;
  } catch (error) {
    console.error("Error calculating storage size:", error);
    return 0;
  }
};
