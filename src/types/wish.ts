/**
 * 願い・誓い関連の型定義
 * Types for wishes and pledges
 */

import { WishCategory } from "./shrine";

// 願い
export interface Wish {
  id: string;
  content: string;
  category: WishCategory;
  tags: string[];
  createdAt: Date;
}

// 誓い
export interface Pledge {
  id: string;
  wishId: string;
  content: string;
  template: string;
  isCompleted: boolean;
  dueDate: Date;
  createdAt: Date;
}

// 奉納
export interface Offering {
  id: string;
  wishId: string;
  amount: number;
  isReal: boolean; // MVP版では常にfalse
  createdAt: Date;
}

// デジタル絵馬
export interface DigitalEma {
  id: string;
  wish: Wish;
  pledge: Pledge;
  offering: Offering;
  imageUrl?: string;
  createdAt: Date;
}

// ご縁みくじ
export interface GoEnMikuji {
  id: string;
  wishCategory: WishCategory;
  advice: string;
  npoCategory: string;
  createdAt: Date;
}

// 御朱印帳エントリ
export interface Goshuin {
  id: string;
  ema: DigitalEma;
  mikuji: GoEnMikuji;
  visitNumber: number;
  createdAt: Date;
}

// 願い入力フォームデータ
export interface WishFormData {
  content: string;
  additionalInfo?: string;
}

// 誓い確認フォームデータ
export interface PledgeFormData {
  content: string;
  isAccepted: boolean;
}
