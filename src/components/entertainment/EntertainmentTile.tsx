"use client";

import { Sparkles } from "lucide-react";
import { PlaceholderBody, SkeletonLines, Tile } from "@/components/ui/Tile";
import { useHydrated } from "@/store/useDashboardStore";

export function EntertainmentTile({ className = "" }: { className?: string }) {
  const hydrated = useHydrated();

  return (
    <Tile
      title="Развлечения"
      icon={Sparkles}
      iconClassName="bg-amber-50 text-amber-600"
      badge="Развлекательный контент"
      className={className}
    >
      {!hydrated ? (
        <SkeletonLines rows={4} />
      ) : (
        <PlaceholderBody
          defaultState="empty"
          emptyTitle="Гороскоп, установка, Таро и кубик"
          emptyHint="Карта Таро и бросок кубика появятся только после явного нажатия"
          errorMessage="Не удалось загрузить развлечения."
        />
      )}
    </Tile>
  );
}
