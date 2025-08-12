/**
 * 鳥居画面（ランディングページ）
 * Torii page (landing page)
 */

"use client";

import Torii from "@/components/shrine/Torii";
import { useShrineNavigation } from "@/lib/hooks/useShrineNavigation";

export default function ToriiPage() {
  const { startPilgrimage } = useShrineNavigation();

  return (
    <div className="min-h-screen w-full">
      <Torii
        className="h-screen"
        onEnterShrine={startPilgrimage}
        showEnterButton={true}
      />
    </div>
  );
}
