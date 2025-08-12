/**
 * ストレージ関連の型定義
 * Types for local storage and data persistence
 */

import {
  Wish,
  Pledge,
  Offering,
  DigitalEma,
  GoEnMikuji,
  Goshuin,
} from "./wish";

// ユーザー情報
export interface UserData {
  id: string;
  visitCount: number;
  lastVisit: Date;
  firstVisit: Date;
}

// アプリケーション設定
export interface AppSettings {
  soundEnabled: boolean;
  animationsEnabled: boolean;
  volume: number; // 0-1
  language: "ja" | "en";
}

// ローカルストレージデータ構造
export interface LocalStorageData {
  user: UserData;
  wishes: Wish[];
  pledges: Pledge[];
  offerings: Offering[];
  emas: DigitalEma[];
  mikujis: GoEnMikuji[];
  goshuin: Goshuin[];
  settings: AppSettings;
  version: string; // データスキーマバージョン
}

// ストレージキー定数
export const STORAGE_KEYS = {
  MAIN_DATA: "virtual_shrine_data",
  SETTINGS: "virtual_shrine_settings",
  USER_SESSION: "virtual_shrine_session",
} as const;

// IndexedDB用のデータベース設定
export interface IndexedDBConfig {
  dbName: string;
  version: number;
  stores: {
    name: string;
    keyPath: string;
    indexes?: { name: string; keyPath: string; unique?: boolean }[];
  }[];
}
