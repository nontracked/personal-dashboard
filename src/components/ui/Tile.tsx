"use client";

import { useState, type ReactNode } from "react";
import {
  AlertTriangle,
  Inbox,
  RefreshCw,
  type LucideIcon,
} from "lucide-react";

export type PlaceholderState = "loading" | "empty" | "error";

interface TileProps {
  title: string;
  icon: LucideIcon;
  /** Tailwind classes for the icon chip (background + icon color) */
  iconClassName: string;
  badge?: string;
  className?: string;
  children: ReactNode;
}

/** Base bento tile: white card, slate border, header with icon chip */
export function Tile({
  title,
  icon: Icon,
  iconClassName,
  badge,
  className = "",
  children,
}: TileProps) {
  return (
    <section
      className={`flex min-h-56 flex-col rounded-2xl border border-slate-200 bg-white p-5 shadow-sm ${className}`}
    >
      <header className="mb-4 flex items-center gap-3">
        <span
          className={`flex h-9 w-9 items-center justify-center rounded-xl ${iconClassName}`}
        >
          <Icon className="h-5 w-5" aria-hidden />
        </span>
        <h2 className="text-base font-semibold text-slate-900">{title}</h2>
        {badge ? (
          <span className="ml-auto rounded-full border border-amber-200 bg-amber-50 px-2.5 py-0.5 text-[11px] font-medium text-amber-700">
            {badge}
          </span>
        ) : null}
      </header>
      <div className="flex flex-1 flex-col">{children}</div>
    </section>
  );
}

export function SkeletonLines({ rows = 4 }: { rows?: number }) {
  return (
    <div className="flex flex-1 flex-col gap-3" aria-busy="true">
      {Array.from({ length: rows }, (_, i) => (
        <div
          key={i}
          className="h-4 animate-pulse rounded-md bg-slate-100"
          style={{ width: `${100 - i * 12}%` }}
        />
      ))}
    </div>
  );
}

export function EmptyState({
  title,
  hint,
  icon: Icon = Inbox,
}: {
  title: string;
  hint?: string;
  icon?: LucideIcon;
}) {
  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-slate-200 bg-slate-50/60 px-4 py-8 text-center">
      <Icon className="h-6 w-6 text-slate-300" aria-hidden />
      <p className="text-sm font-medium text-slate-600">{title}</p>
      {hint ? <p className="text-xs text-slate-400">{hint}</p> : null}
    </div>
  );
}

export function ErrorState({
  message,
  onRetry,
}: {
  message: string;
  onRetry?: () => void;
}) {
  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-3 rounded-xl border border-rose-100 bg-rose-50/60 px-4 py-8 text-center">
      <AlertTriangle className="h-6 w-6 text-rose-400" aria-hidden />
      <p className="text-sm font-medium text-rose-700">{message}</p>
      {onRetry ? (
        <button
          type="button"
          onClick={onRetry}
          className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-medium text-white transition-colors hover:bg-indigo-500"
        >
          <RefreshCw className="h-3.5 w-3.5" aria-hidden />
          Повторить
        </button>
      ) : null}
    </div>
  );
}

/**
 * Dev-only segmented control used in Chapter 1 to preview every
 * placeholder state (loading / empty / error) inside a tile.
 */
export function StateSwitcher({
  state,
  onChange,
}: {
  state: PlaceholderState;
  onChange: (state: PlaceholderState) => void;
}) {
  const options: { value: PlaceholderState; label: string }[] = [
    { value: "loading", label: "loading" },
    { value: "empty", label: "empty" },
    { value: "error", label: "error" },
  ];
  return (
    <div className="mb-3 inline-flex self-start overflow-hidden rounded-lg border border-slate-200 text-[11px] font-medium">
      {options.map((o) => (
        <button
          key={o.value}
          type="button"
          onClick={() => onChange(o.value)}
          className={`px-2.5 py-1 transition-colors ${
            state === o.value
              ? "bg-indigo-600 text-white"
              : "bg-white text-slate-500 hover:bg-slate-50"
          }`}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

/** Renders one of the placeholder states; wires the switcher + retry demo */
export function PlaceholderBody({
  defaultState,
  skeletonRows = 4,
  emptyTitle,
  emptyHint,
  emptyIcon,
  errorMessage = "Не удалось загрузить данные.",
}: {
  defaultState: PlaceholderState;
  skeletonRows?: number;
  emptyTitle: string;
  emptyHint?: string;
  emptyIcon?: LucideIcon;
  errorMessage?: string;
}) {
  const [state, setState] = useState<PlaceholderState>(defaultState);
  return (
    <>
      <StateSwitcher state={state} onChange={setState} />
      {state === "loading" ? <SkeletonLines rows={skeletonRows} /> : null}
      {state === "empty" ? (
        <EmptyState title={emptyTitle} hint={emptyHint} icon={emptyIcon} />
      ) : null}
      {state === "error" ? (
        <ErrorState
          message={errorMessage}
          onRetry={() => setState("loading")}
        />
      ) : null}
    </>
  );
}
