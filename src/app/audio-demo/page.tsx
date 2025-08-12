/**
 * 音響システムデモページ
 * Audio system demo page
 */

import { AudioDemo } from "@/components/audio/AudioDemo";

export default function AudioDemoPage() {
  return <AudioDemo />;
}

export const metadata = {
  title: "音響システムデモ - バーチャル神社 en",
  description: "Web Audio APIを使用した音響効果のデモンストレーション",
};
