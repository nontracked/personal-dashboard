"use client";

import { UserRound } from "lucide-react";
import { PlaceholderBody, SkeletonLines, Tile } from "@/components/ui/Tile";
import { useDashboardStore, useHydrated } from "@/store/useDashboardStore";

export function ProfileTile({ className = "" }: { className?: string }) {
  const hydrated = useHydrated();
  const profile = useDashboardStore((s) => s.profile);

  return (
    <Tile
      title="Профиль"
      icon={UserRound}
      iconClassName="bg-indigo-50 text-indigo-600"
      className={className}
    >
      {!hydrated ? (
        <SkeletonLines rows={4} />
      ) : profile.name ? (
        <div className="flex flex-1 flex-col justify-center gap-1">
          <p className="text-lg font-semibold text-slate-900">{profile.name}</p>
          <p className="text-sm text-slate-500">
            {profile.birthDate ?? "Дата рождения не указана"}
          </p>
          <p className="text-xs text-slate-400">
            Интересов: {profile.interests.length}
          </p>
        </div>
      ) : (
        <PlaceholderBody
          defaultState="empty"
          emptyTitle="Профиль не заполнен"
          emptyHint="Имя, дата рождения и интересы появятся в следующей главе"
          errorMessage="Не удалось загрузить профиль."
        />
      )}
    </Tile>
  );
}

