/**
 * 神社参拝フローのナビゲーション管理
 * Shrine pilgrimage flow navigation management
 */

export enum ShrineStep {
  TORII = "torii",
  TEMIZUYA = "temizuya",
  HAIDEN = "haiden",
  EMA = "ema",
  RESULT = "result",
}

export const SHRINE_ROUTES = {
  [ShrineStep.TORII]: "/",
  [ShrineStep.TEMIZUYA]: "/temizuya",
  [ShrineStep.HAIDEN]: "/haiden",
  [ShrineStep.EMA]: "/ema",
  [ShrineStep.RESULT]: "/result",
} as const;

export const SHRINE_STEP_ORDER = [
  ShrineStep.TORII,
  ShrineStep.TEMIZUYA,
  ShrineStep.HAIDEN,
  ShrineStep.EMA,
  ShrineStep.RESULT,
];

/**
 * 現在のステップから次のステップを取得
 */
export function getNextStep(currentStep: ShrineStep): ShrineStep | null {
  const currentIndex = SHRINE_STEP_ORDER.indexOf(currentStep);
  if (currentIndex === -1 || currentIndex === SHRINE_STEP_ORDER.length - 1) {
    return null;
  }
  return SHRINE_STEP_ORDER[currentIndex + 1];
}

/**
 * 現在のステップから前のステップを取得
 */
export function getPreviousStep(currentStep: ShrineStep): ShrineStep | null {
  const currentIndex = SHRINE_STEP_ORDER.indexOf(currentStep);
  if (currentIndex <= 0) {
    return null;
  }
  return SHRINE_STEP_ORDER[currentIndex - 1];
}

/**
 * ステップからルートパスを取得
 */
export function getStepRoute(step: ShrineStep): string {
  return SHRINE_ROUTES[step];
}

/**
 * 参拝進捗を計算（パーセンテージ）
 */
export function calculateProgress(currentStep: ShrineStep): number {
  const currentIndex = SHRINE_STEP_ORDER.indexOf(currentStep);
  if (currentIndex === -1) return 0;
  return Math.round(((currentIndex + 1) / SHRINE_STEP_ORDER.length) * 100);
}

/**
 * ステップの日本語名を取得
 */
export function getStepDisplayName(step: ShrineStep): string {
  const names = {
    [ShrineStep.TORII]: "鳥居",
    [ShrineStep.TEMIZUYA]: "手水舎",
    [ShrineStep.HAIDEN]: "拝殿",
    [ShrineStep.EMA]: "絵馬奉納",
    [ShrineStep.RESULT]: "結果",
  };
  return names[step];
}
