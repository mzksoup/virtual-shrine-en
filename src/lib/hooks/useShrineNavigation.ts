/**
 * 神社参拝ナビゲーションフック
 * Shrine pilgrimage navigation hook
 */

"use client";

import { useRouter, usePathname } from "next/navigation";
import { useCallback, useMemo } from "react";
import {
  ShrineStep,
  SHRINE_ROUTES,
  getNextStep,
  getPreviousStep,
  calculateProgress,
  getStepDisplayName,
} from "@/lib/navigation/shrineNavigation";

export function useShrineNavigation() {
  const router = useRouter();
  const pathname = usePathname();

  // 現在のステップを判定
  const currentStep = useMemo((): ShrineStep => {
    const routeEntry = Object.entries(SHRINE_ROUTES).find(
      ([, route]) => route === pathname
    );
    return routeEntry ? (routeEntry[0] as ShrineStep) : ShrineStep.TORII;
  }, [pathname]);

  // 次のステップに進む
  const goToNextStep = useCallback(() => {
    const nextStep = getNextStep(currentStep);
    if (nextStep) {
      router.push(SHRINE_ROUTES[nextStep]);
    }
  }, [currentStep, router]);

  // 前のステップに戻る
  const goToPreviousStep = useCallback(() => {
    const previousStep = getPreviousStep(currentStep);
    if (previousStep) {
      router.push(SHRINE_ROUTES[previousStep]);
    }
  }, [currentStep, router]);

  // 特定のステップに移動
  const goToStep = useCallback(
    (step: ShrineStep) => {
      router.push(SHRINE_ROUTES[step]);
    },
    [router]
  );

  // 参拝を開始（鳥居から手水舎へ）
  const startPilgrimage = useCallback(() => {
    router.push(SHRINE_ROUTES[ShrineStep.TEMIZUYA]);
  }, [router]);

  // 参拝を最初からやり直し
  const restartPilgrimage = useCallback(() => {
    router.push(SHRINE_ROUTES[ShrineStep.TORII]);
  }, [router]);

  const progress = calculateProgress(currentStep);
  const stepDisplayName = getStepDisplayName(currentStep);
  const canGoNext = getNextStep(currentStep) !== null;
  const canGoPrevious = getPreviousStep(currentStep) !== null;

  return {
    currentStep,
    stepDisplayName,
    progress,
    canGoNext,
    canGoPrevious,
    goToNextStep,
    goToPreviousStep,
    goToStep,
    startPilgrimage,
    restartPilgrimage,
  };
}
