"use client";

import { CalendarCheck2 } from "lucide-react";
import { PlaceholderBody, SkeletonLines, Tile } from "@/components/ui/Tile";
import { useDashboardStore, useHydrated } from "@/store/useDashboardStore";
import { todayKey } from "@/lib/date";

export function HabitsTile({ className = "" }: { className?: string }) {
  const hydrated = useHydrated();
  const habits = useDashboardStore((s) => s.habits);
  const selectedDate = useDashboardStore((s) => s.selectedDate) || todayKey();

  return (
    <Tile
      title="Календарь и привычки"
      icon={CalendarCheck2}
      iconClassName="bg-emerald-50 text-emerald-600"
      className={className}
    >
      {!hydrated ? (
        <SkeletonLines rows={6} />
      ) : habits.length === 0 ? (
        <PlaceholderBody
          defaultState="loading"
          skeletonRows={6}
          emptyTitle={`Нет привычек на ${selectedDate}`}
          emptyHint="Календарь и трекер привычек появятся в следующих главах"
          errorMessage="Не удалось загрузить привычки."
        />
      ) : (
        <PlaceholderBody
          defaultState="empty"
          skeletonRows={6}
          emptyTitle={`Привычки на ${selectedDate}`}
          emptyHint="Отметки выполнения привязаны к выбранной дате"
        />
      )}
    </Tile>
  );
}
