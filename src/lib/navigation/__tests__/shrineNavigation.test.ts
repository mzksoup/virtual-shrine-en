/**
 * 神社参拝ナビゲーションのテスト
 * Shrine pilgrimage navigation tests
 */

import { describe, it, expect } from "vitest";
import {
  ShrineStep,
  SHRINE_ROUTES,
  SHRINE_STEP_ORDER,
  getNextStep,
  getPreviousStep,
  getStepRoute,
  calculateProgress,
  getStepDisplayName,
} from "../shrineNavigation";

describe("ShrineNavigation", () => {
  describe("getNextStep", () => {
    it("鳥居から手水舎に進む", () => {
      expect(getNextStep(ShrineStep.TORII)).toBe(ShrineStep.TEMIZUYA);
    });

    it("手水舎から拝殿に進む", () => {
      expect(getNextStep(ShrineStep.TEMIZUYA)).toBe(ShrineStep.HAIDEN);
    });

    it("最後のステップからはnullを返す", () => {
      expect(getNextStep(ShrineStep.RESULT)).toBeNull();
    });
  });

  describe("getPreviousStep", () => {
    it("手水舎から鳥居に戻る", () => {
      expect(getPreviousStep(ShrineStep.TEMIZUYA)).toBe(ShrineStep.TORII);
    });

    it("拝殿から手水舎に戻る", () => {
      expect(getPreviousStep(ShrineStep.HAIDEN)).toBe(ShrineStep.TEMIZUYA);
    });

    it("最初のステップからはnullを返す", () => {
      expect(getPreviousStep(ShrineStep.TORII)).toBeNull();
    });
  });

  describe("getStepRoute", () => {
    it("各ステップの正しいルートを返す", () => {
      expect(getStepRoute(ShrineStep.TORII)).toBe("/");
      expect(getStepRoute(ShrineStep.TEMIZUYA)).toBe("/temizuya");
      expect(getStepRoute(ShrineStep.HAIDEN)).toBe("/haiden");
      expect(getStepRoute(ShrineStep.EMA)).toBe("/ema");
      expect(getStepRoute(ShrineStep.RESULT)).toBe("/result");
    });
  });

  describe("calculateProgress", () => {
    it("各ステップの進捗率を正しく計算する", () => {
      expect(calculateProgress(ShrineStep.TORII)).toBe(20);
      expect(calculateProgress(ShrineStep.TEMIZUYA)).toBe(40);
      expect(calculateProgress(ShrineStep.HAIDEN)).toBe(60);
      expect(calculateProgress(ShrineStep.EMA)).toBe(80);
      expect(calculateProgress(ShrineStep.RESULT)).toBe(100);
    });
  });

  describe("getStepDisplayName", () => {
    it("各ステップの日本語名を返す", () => {
      expect(getStepDisplayName(ShrineStep.TORII)).toBe("鳥居");
      expect(getStepDisplayName(ShrineStep.TEMIZUYA)).toBe("手水舎");
      expect(getStepDisplayName(ShrineStep.HAIDEN)).toBe("拝殿");
      expect(getStepDisplayName(ShrineStep.EMA)).toBe("絵馬奉納");
      expect(getStepDisplayName(ShrineStep.RESULT)).toBe("結果");
    });
  });

  describe("SHRINE_STEP_ORDER", () => {
    it("正しい順序でステップが定義されている", () => {
      expect(SHRINE_STEP_ORDER).toEqual([
        ShrineStep.TORII,
        ShrineStep.TEMIZUYA,
        ShrineStep.HAIDEN,
        ShrineStep.EMA,
        ShrineStep.RESULT,
      ]);
    });
  });

  describe("SHRINE_ROUTES", () => {
    it("全てのステップにルートが定義されている", () => {
      expect(Object.keys(SHRINE_ROUTES)).toHaveLength(5);
      expect(SHRINE_ROUTES[ShrineStep.TORII]).toBe("/");
      expect(SHRINE_ROUTES[ShrineStep.TEMIZUYA]).toBe("/temizuya");
      expect(SHRINE_ROUTES[ShrineStep.HAIDEN]).toBe("/haiden");
      expect(SHRINE_ROUTES[ShrineStep.EMA]).toBe("/ema");
      expect(SHRINE_ROUTES[ShrineStep.RESULT]).toBe("/result");
    });
  });
});
