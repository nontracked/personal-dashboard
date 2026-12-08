"use client";

import { Newspaper } from "lucide-react";
import { PlaceholderBody, SkeletonLines, Tile } from "@/components/ui/Tile";
import { useHydrated } from "@/store/useDashboardStore";

export function NewsTile({ className = "" }: { className?: string }) {
  const hydrated = useHydrated();

  return (
    <Tile
      title="Новости"
      icon={Newspaper}
      iconClassName="bg-sky-50 text-sky-600"
      className={className}
    >
      {!hydrated ? (
        <SkeletonLines rows={5} />
      ) : (
        <PlaceholderBody
          defaultState="error"
          skeletonRows={5}
          emptyTitle="Лента пока пуста"
          emptyHint="RSS-источники и адаптация по интересам появятся в следующих главах"
          errorMessage="Не удалось загрузить новости из RSS-источников."
        />
      )}
    </Tile>
  );
}
