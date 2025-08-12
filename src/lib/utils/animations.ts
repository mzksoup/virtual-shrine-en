/**
 * アニメーションユーティリティ
 * Animation utilities for Framer Motion
 */

import { Variants } from "framer-motion";

// 基本的なフェードイン・アウト
export const fadeInOut: Variants = {
  initial: { opacity: 0 },
  animate: { opacity: 1 },
  exit: { opacity: 0 },
};

// スライドイン（下から上へ）
export const slideInUp: Variants = {
  initial: { opacity: 0, y: 50 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: -50 },
};

// スケールアニメーション
export const scaleInOut: Variants = {
  initial: { opacity: 0, scale: 0.8 },
  animate: { opacity: 1, scale: 1 },
  exit: { opacity: 0, scale: 0.8 },
};

// 波紋エフェクト用
export const rippleEffect: Variants = {
  initial: { scale: 0, opacity: 0.8 },
  animate: {
    scale: [0, 1, 1.5],
    opacity: [0.8, 0.4, 0],
    transition: { duration: 1.5, ease: "easeOut" },
  },
};

// お辞儀アニメーション
export const bowAnimation: Variants = {
  initial: { rotateX: 0 },
  animate: {
    rotateX: [0, -15, 0],
    transition: { duration: 1.5, ease: "easeInOut" },
  },
};

// コイン落下アニメーション
export const coinDrop: Variants = {
  initial: { y: -100, rotateZ: 0, opacity: 0 },
  animate: {
    y: 0,
    rotateZ: 720,
    opacity: [0, 1, 1, 0],
    transition: {
      duration: 2,
      ease: "easeIn",
      opacity: { times: [0, 0.1, 0.9, 1] },
    },
  },
};
