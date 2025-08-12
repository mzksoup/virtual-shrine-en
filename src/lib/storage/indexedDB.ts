/**
 * IndexedDB管理ユーティリティ
 * IndexedDB management utilities for large data storage
 */

import { IndexedDBConfig } from "@/types/storage";
import { DigitalEma } from "@/types/wish";
import { WishCategory } from "@/types/shrine";

// IndexedDBの設定
const DB_CONFIG: IndexedDBConfig = {
  dbName: "DigitalShrineDB",
  version: 1,
  stores: [
    {
      name: "emas",
      keyPath: "id",
      indexes: [
        { name: "createdAt", keyPath: "createdAt" },
        { name: "wishCategory", keyPath: "wish.category" },
      ],
    },
    {
      name: "images",
      keyPath: "id",
      indexes: [
        { name: "emaId", keyPath: "emaId" },
        { name: "createdAt", keyPath: "createdAt" },
      ],
    },
  ],
};

// 画像データ用の型
interface ImageData {
  id: string;
  emaId: string;
  blob: Blob;
  mimeType: string;
  createdAt: Date;
}

/**
 * IndexedDBを初期化
 */
export const initIndexedDB = (): Promise<IDBDatabase> => {
  return new Promise((resolve, reject) => {
    if (typeof window === "undefined") {
      reject(new Error("IndexedDB is not available in server environment"));
      return;
    }

    const request = indexedDB.open(DB_CONFIG.dbName, DB_CONFIG.version);

    request.onerror = () => {
      reject(new Error("Failed to open IndexedDB"));
    };

    request.onsuccess = () => {
      resolve(request.result);
    };

    request.onupgradeneeded = (event) => {
      const db = (event.target as IDBOpenDBRequest).result;

      // 既存のストアを削除（バージョンアップ時）
      for (const storeName of Array.from(db.objectStoreNames)) {
        db.deleteObjectStore(storeName);
      }

      // 新しいストアを作成
      DB_CONFIG.stores.forEach((storeConfig) => {
        const store = db.createObjectStore(storeConfig.name, {
          keyPath: storeConfig.keyPath,
        });

        // インデックスを作成
        if (storeConfig.indexes) {
          storeConfig.indexes.forEach((index) => {
            store.createIndex(index.name, index.keyPath, {
              unique: index.unique || false,
            });
          });
        }
      });
    };
  });
};

/**
 * 絵馬データを保存
 */
export const saveEmaToIndexedDB = async (ema: DigitalEma): Promise<void> => {
  try {
    const db = await initIndexedDB();
    const transaction = db.transaction(["emas"], "readwrite");
    const store = transaction.objectStore("emas");

    return new Promise((resolve, reject) => {
      const request = store.put(ema);

      request.onsuccess = () => resolve();
      request.onerror = () => reject(new Error("Failed to save ema"));
    });
  } catch (error) {
    console.error("Error saving ema to IndexedDB:", error);
    throw error;
  }
};

/**
 * 絵馬データを取得
 */
export const getEmaFromIndexedDB = async (
  id: string
): Promise<DigitalEma | null> => {
  try {
    const db = await initIndexedDB();
    const transaction = db.transaction(["emas"], "readonly");
    const store = transaction.objectStore("emas");

    return new Promise((resolve, reject) => {
      const request = store.get(id);

      request.onsuccess = () => {
        const result = request.result;
        if (result) {
          // 日付文字列をDateオブジェクトに変換
          const ema: DigitalEma = {
            id: result.id,
            createdAt: new Date(result.createdAt),
            imageUrl: result.imageUrl,
            wish: {
              id: result.wish.id,
              content: result.wish.content,
              category: result.wish.category,
              tags: result.wish.tags,
              createdAt: new Date(result.wish.createdAt),
            },
            pledge: {
              id: result.pledge.id,
              wishId: result.pledge.wishId,
              content: result.pledge.content,
              template: result.pledge.template,
              isCompleted: result.pledge.isCompleted,
              createdAt: new Date(result.pledge.createdAt),
              dueDate: new Date(result.pledge.dueDate),
            },
            offering: {
              id: result.offering.id,
              wishId: result.offering.wishId,
              amount: result.offering.amount,
              isReal: result.offering.isReal,
              createdAt: new Date(result.offering.createdAt),
            },
          };
          resolve(ema);
        } else {
          resolve(null);
        }
      };
      request.onerror = () => reject(new Error("Failed to get ema"));
    });
  } catch (error) {
    console.error("Error getting ema from IndexedDB:", error);
    return null;
  }
};

/**
 * 全ての絵馬データを取得
 */
export const getAllEmasFromIndexedDB = async (): Promise<DigitalEma[]> => {
  try {
    const db = await initIndexedDB();
    const transaction = db.transaction(["emas"], "readonly");
    const store = transaction.objectStore("emas");

    return new Promise((resolve, reject) => {
      const request = store.getAll();

      request.onsuccess = () => {
        const results = request.result || [];
        // 日付文字列をDateオブジェクトに変換
        const emas: DigitalEma[] = results.map(
          (result: Record<string, unknown>) => {
            const wish = result.wish as Record<string, unknown>;
            const pledge = result.pledge as Record<string, unknown>;
            const offering = result.offering as Record<string, unknown>;

            return {
              id: result.id as string,
              createdAt: new Date(result.createdAt as string),
              imageUrl: result.imageUrl as string | undefined,
              wish: {
                id: wish.id as string,
                content: wish.content as string,
                category: wish.category as WishCategory,
                tags: wish.tags as string[],
                createdAt: new Date(wish.createdAt as string),
              },
              pledge: {
                id: pledge.id as string,
                wishId: pledge.wishId as string,
                content: pledge.content as string,
                template: pledge.template as string,
                isCompleted: pledge.isCompleted as boolean,
                createdAt: new Date(pledge.createdAt as string),
                dueDate: new Date(pledge.dueDate as string),
              },
              offering: {
                id: offering.id as string,
                wishId: offering.wishId as string,
                amount: offering.amount as number,
                isReal: offering.isReal as boolean,
                createdAt: new Date(offering.createdAt as string),
              },
            };
          }
        );
        resolve(emas);
      };
      request.onerror = () => reject(new Error("Failed to get all emas"));
    });
  } catch (error) {
    console.error("Error getting all emas from IndexedDB:", error);
    return [];
  }
};

/**
 * 画像データを保存
 */
export const saveImageToIndexedDB = async (
  emaId: string,
  blob: Blob,
  mimeType: string
): Promise<string> => {
  try {
    const db = await initIndexedDB();
    const transaction = db.transaction(["images"], "readwrite");
    const store = transaction.objectStore("images");

    const imageData: ImageData = {
      id: `img_${emaId}_${Date.now()}`,
      emaId,
      blob,
      mimeType,
      createdAt: new Date(),
    };

    return new Promise((resolve, reject) => {
      const request = store.put(imageData);

      request.onsuccess = () => resolve(imageData.id);
      request.onerror = () => reject(new Error("Failed to save image"));
    });
  } catch (error) {
    console.error("Error saving image to IndexedDB:", error);
    throw error;
  }
};

/**
 * 画像データを取得
 */
export const getImageFromIndexedDB = async (
  imageId: string
): Promise<string | null> => {
  try {
    const db = await initIndexedDB();
    const transaction = db.transaction(["images"], "readonly");
    const store = transaction.objectStore("images");

    return new Promise((resolve, reject) => {
      const request = store.get(imageId);

      request.onsuccess = () => {
        const result = request.result;
        if (result && result.blob) {
          // BlobをData URLに変換
          const reader = new FileReader();
          reader.onload = () => resolve(reader.result as string);
          reader.onerror = () => reject(new Error("Failed to read image blob"));
          reader.readAsDataURL(result.blob);
        } else {
          resolve(null);
        }
      };
      request.onerror = () => reject(new Error("Failed to get image"));
    });
  } catch (error) {
    console.error("Error getting image from IndexedDB:", error);
    return null;
  }
};

/**
 * 古いデータを削除（容量管理）
 */
export const cleanupOldData = async (
  daysToKeep: number = 30
): Promise<void> => {
  try {
    const db = await initIndexedDB();
    const cutoffDate = new Date();
    cutoffDate.setDate(cutoffDate.getDate() - daysToKeep);

    // 古い絵馬を削除
    const emaTransaction = db.transaction(["emas"], "readwrite");
    const emaStore = emaTransaction.objectStore("emas");
    const emaIndex = emaStore.index("createdAt");
    const emaRange = IDBKeyRange.upperBound(cutoffDate);

    const emaRequest = emaIndex.openCursor(emaRange);
    emaRequest.onsuccess = (event) => {
      const cursor = (event.target as IDBRequest).result;
      if (cursor) {
        cursor.delete();
        cursor.continue();
      }
    };

    // 古い画像を削除
    const imageTransaction = db.transaction(["images"], "readwrite");
    const imageStore = imageTransaction.objectStore("images");
    const imageIndex = imageStore.index("createdAt");
    const imageRange = IDBKeyRange.upperBound(cutoffDate);

    const imageRequest = imageIndex.openCursor(imageRange);
    imageRequest.onsuccess = (event) => {
      const cursor = (event.target as IDBRequest).result;
      if (cursor) {
        cursor.delete();
        cursor.continue();
      }
    };
  } catch (error) {
    console.error("Error cleaning up old data:", error);
  }
};

/**
 * IndexedDBのサイズを取得（概算）
 */
export const getIndexedDBSize = async (): Promise<number> => {
  try {
    if (!navigator.storage || !navigator.storage.estimate) {
      return 0;
    }

    const estimate = await navigator.storage.estimate();
    return estimate.usage || 0;
  } catch (error) {
    console.error("Error getting IndexedDB size:", error);
    return 0;
  }
};

/**
 * IndexedDBをクリア
 */
export const clearIndexedDB = async (): Promise<void> => {
  try {
    const db = await initIndexedDB();

    const transaction = db.transaction(["emas", "images"], "readwrite");

    const emaStore = transaction.objectStore("emas");
    const imageStore = transaction.objectStore("images");

    await Promise.all([
      new Promise<void>((resolve, reject) => {
        const request = emaStore.clear();
        request.onsuccess = () => resolve();
        request.onerror = () => reject(new Error("Failed to clear emas"));
      }),
      new Promise<void>((resolve, reject) => {
        const request = imageStore.clear();
        request.onsuccess = () => resolve();
        request.onerror = () => reject(new Error("Failed to clear images"));
      }),
    ]);
  } catch (error) {
    console.error("Error clearing IndexedDB:", error);
    throw error;
  }
};
