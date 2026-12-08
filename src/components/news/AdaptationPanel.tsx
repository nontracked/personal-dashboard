"use client";

import { useState } from "react";
import { ChevronDown, RotateCcw, ThumbsDown, ThumbsUp } from "lucide-react";
import { useDashboardStore } from "@/store/useDashboardStore";

/**
 * Transparency panel: shows the current adaptation weights, reaction
 * counts and lets the user reset the adaptation to profile defaults.
 */
export function AdaptationPanel() {
  const [open, setOpen] = useState(false);
  const interestWeights = useDashboardStore((s) => s.interestWeights);
  const likedNewsIds = useDashboardStore((s) => s.likedNewsIds);
  const dislikedNewsIds = useDashboardStore((s) => s.dislikedNewsIds);
  const resetInterestWeights = useDashboardStore(
    (s) => s.resetInterestWeights,
  );

  const rows = Object.entries(interestWeights).sort((a, b) => b[1] - a[1]);
  const maxAbs = Math.max(
    1,
    ...rows.map(([, w]) => Math.abs(w)),
  );

  return (
    <div className="rounded-xl border border-slate-200 bg-slate-50/60">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        className="flex w-full items-center gap-2 px-3 py-2 text-left"
      >
        <span className="text-xs font-semibold text-slate-700">
          Как работает подборка
        </span>
        <span className="ml-auto inline-flex items-center gap-3 text-[11px] text-slate-500">
          <span className="inline-flex items-center gap-1">
            <ThumbsUp className="h-3 w-3 text-emerald-500" aria-hidden />
            {likedNewsIds.length}
          </span>
          <span className="inline-flex items-center gap-1">
            <ThumbsDown className="h-3 w-3 text-rose-400" aria-hidden />
            {dislikedNewsIds.length}
          </span>
        </span>
        <ChevronDown
          className={`h-4 w-4 text-slate-400 transition-transform ${open ? "rotate-180" : ""}`}
          aria-hidden
        />
      </button>

      {open ? (
        <div className="border-t border-slate-200 px-3 py-3">
          {rows.length === 0 ? (
            <p className="text-xs text-slate-500">
              Веса пока не заданы — добавьте интересы в профиле или
              отреагируйте на новости, и подборка начнёт адаптироваться.
            </p>
          ) : (
            <ul className="flex flex-col gap-1.5">
              {rows.map(([tag, weight]) => (
                <li key={tag} className="flex items-center gap-2">
                  <span className="w-28 truncate text-xs text-slate-700">
                    {tag}
                  </span>
                  <span className="relative h-2 flex-1 overflow-hidden rounded-full bg-slate-200/80">
                    <span
                      className={`absolute inset-y-0 left-1/2 rounded-full ${
                        weight >= 0 ? "bg-indigo-500" : "-translate-x-full bg-rose-400"
                      }`}
                      style={{
                        width: `${(Math.abs(weight) / maxAbs) * 50}%`,
                      }}
                    />
                  </span>
                  <span
                    className={`w-10 text-right text-xs font-medium tabular-nums ${
                      weight >= 0 ? "text-indigo-700" : "text-rose-600"
                    }`}
                  >
                    {weight > 0 ? "+" : ""}
                    {Math.round(weight * 10) / 10}
                  </span>
                </li>
              ))}
            </ul>
          )}

          <div className="mt-3 flex items-center justify-between gap-2">
            <p className="text-[11px] leading-snug text-slate-400">
              «Интересно» усиливает совпавшие темы (+1.5), «Не интересно»
              ослабляет (−2). Сброс вернёт веса интересов из профиля.
            </p>
            <button
              type="button"
              onClick={resetInterestWeights}
              className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-600 transition-colors hover:border-rose-300 hover:text-rose-600"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden />
              Сбросить адаптацию
            </button>
          </div>
        </div>
      ) : null}
    </div>
  );
}
