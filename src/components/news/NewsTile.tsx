"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { formatDistanceToNow, parseISO } from "date-fns";
import { ru } from "date-fns/locale";
import {
  ExternalLink,
  Info,
  Newspaper,
  RefreshCw,
  ThumbsDown,
  ThumbsUp,
} from "lucide-react";
import {
  EmptyState,
  ErrorState,
  SkeletonLines,
  Tile,
} from "@/components/ui/Tile";
import { AdaptationPanel } from "@/components/news/AdaptationPanel";
import { useDashboardStore, useHydrated } from "@/store/useDashboardStore";
import {
  matchedInterests,
  rankNews,
  type NewsItem,
} from "@/lib/newsRanking";

type FeedStatus = "loading" | "ok" | "error";

interface FeedResponse {
  items?: NewsItem[];
  sources?: { name: string; ok: boolean; count: number }[];
  error?: string;
}

const MAX_VISIBLE = 12;

export function NewsTile({ className = "" }: { className?: string }) {
  const hydrated = useHydrated();
  const interests = useDashboardStore((s) => s.profile.interests);
  const interestWeights = useDashboardStore((s) => s.interestWeights);
  const likedNewsIds = useDashboardStore((s) => s.likedNewsIds);
  const dislikedNewsIds = useDashboardStore((s) => s.dislikedNewsIds);
  const likeNews = useDashboardStore((s) => s.likeNews);
  const dislikeNews = useDashboardStore((s) => s.dislikeNews);

  const [status, setStatus] = useState<FeedStatus>("loading");
  const [items, setItems] = useState<NewsItem[]>([]);
  const [sources, setSources] = useState<
    { name: string; ok: boolean; count: number }[]
  >([]);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async (simulateError: boolean) => {
    setStatus("loading");
    setError(null);
    try {
      const res = await fetch(
        `/api/news${simulateError ? "?simulateError=1" : ""}`,
      );
      const data = (await res.json()) as FeedResponse;
      if (!res.ok || !data.items) {
        setStatus("error");
        setError(data.error ?? "Не удалось загрузить новости.");
        setSources(data.sources ?? []);
        return;
      }
      setItems(data.items);
      setSources(data.sources ?? []);
      setStatus("ok");
    } catch {
      setStatus("error");
      setError("Не удалось связаться с сервером новостей.");
    }
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    queueMicrotask(() => void load(false));
  }, [hydrated, load]);

  const ranked = useMemo(
    () =>
      rankNews(items, {
        interests,
        interestWeights,
        likedNewsIds,
        dislikedNewsIds,
      }),
    [items, interests, interestWeights, likedNewsIds, dislikedNewsIds],
  );

  const okSources = sources.filter((s) => s.ok).map((s) => s.name);
  const failedSources = sources.filter((s) => !s.ok).map((s) => s.name);

  return (
    <Tile
      title="Новости"
      icon={Newspaper}
      iconClassName="bg-sky-50 text-sky-600"
      className={className}
    >
      {!hydrated || status === "loading" ? (
        <SkeletonLines rows={8} />
      ) : status === "error" ? (
        <div className="flex flex-1 flex-col gap-3">
          <ErrorState
            message={error ?? "Не удалось загрузить новости."}
            onRetry={() => void load(false)}
          />
          <button
            type="button"
            onClick={() => void load(false)}
            className="self-center text-[11px] text-slate-400 underline-offset-2 hover:text-slate-600 hover:underline"
          >
            Вернуться к реальной ленте
          </button>
        </div>
      ) : ranked.length === 0 ? (
        <EmptyState
          title="Лента пока пуста"
          hint="Источники ответили без новостей — попробуйте обновить позже"
        />
      ) : (
        <div className="flex flex-1 flex-col gap-3">
          <div className="flex items-center justify-between gap-2">
            <p className="text-[11px] leading-snug text-slate-400">
              Источники: {okSources.join(", ") || "—"}
              {failedSources.length > 0
                ? ` · недоступны: ${failedSources.join(", ")}`
                : ""}
            </p>
            <div className="flex shrink-0 items-center gap-1">
              <button
                type="button"
                onClick={() => void load(false)}
                title="Обновить ленту"
                className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-600"
              >
                <RefreshCw className="h-3.5 w-3.5" aria-hidden />
              </button>
              <button
                type="button"
                onClick={() => void load(true)}
                className="rounded-lg border border-dashed border-slate-200 px-2 py-1 text-[10px] text-slate-400 transition-colors hover:border-rose-300 hover:text-rose-500"
                title="Проверить состояние ошибки"
              >
                Симулировать сбой
              </button>
            </div>
          </div>

          <ul className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
            {ranked.slice(0, MAX_VISIBLE).map((item) => {
              const liked = likedNewsIds.includes(item.id);
              const disliked = dislikedNewsIds.includes(item.id);
              const tags = matchedInterests(item, interests);
              return (
                <li
                  key={item.id}
                  className={`flex flex-col rounded-xl border p-3 transition-colors ${
                    disliked
                      ? "border-slate-200 bg-slate-50/80 opacity-60"
                      : "border-slate-200 bg-white hover:border-sky-200"
                  }`}
                >
                  <div className="mb-1 flex items-center gap-2 text-[10px] text-slate-400">
                    <span className="font-semibold uppercase tracking-wide text-sky-600">
                      {item.source}
                    </span>
                    <span>
                      {formatDistanceToNow(parseISO(item.pubDate), {
                        locale: ru,
                        addSuffix: true,
                      })}
                    </span>
                  </div>
                  <a
                    href={item.link}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group inline-flex items-start gap-1 text-sm font-semibold leading-snug text-slate-900 hover:text-indigo-700"
                  >
                    <span className="flex-1">{item.title}</span>
                    <ExternalLink
                      className="mt-0.5 h-3.5 w-3.5 shrink-0 text-slate-300 transition-colors group-hover:text-indigo-500"
                      aria-hidden
                    />
                  </a>
                  {item.snippet ? (
                    <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-slate-500">
                      {item.snippet}
                    </p>
                  ) : null}

                  <div className="mt-2 flex flex-col gap-1 rounded-lg bg-slate-50 px-2 py-1.5">
                    {item.reasons.map((reason) => (
                      <p
                        key={reason}
                        className="flex items-start gap-1 text-[10px] leading-snug text-slate-500"
                      >
                        <Info
                          className="mt-px h-3 w-3 shrink-0 text-indigo-400"
                          aria-hidden
                        />
                        {reason}
                      </p>
                    ))}
                  </div>

                  <div className="mt-2 flex gap-1.5">
                    <button
                      type="button"
                      onClick={() => likeNews(item.id, tags)}
                      aria-pressed={liked}
                      className={`inline-flex flex-1 items-center justify-center gap-1 rounded-lg border px-2 py-1 text-[11px] font-medium transition-colors ${
                        liked
                          ? "border-emerald-500 bg-emerald-50 text-emerald-700"
                          : "border-slate-200 text-slate-500 hover:border-emerald-300 hover:text-emerald-600"
                      }`}
                    >
                      <ThumbsUp className="h-3 w-3" aria-hidden />
                      Интересно
                    </button>
                    <button
                      type="button"
                      onClick={() => dislikeNews(item.id, tags)}
                      aria-pressed={disliked}
                      className={`inline-flex flex-1 items-center justify-center gap-1 rounded-lg border px-2 py-1 text-[11px] font-medium transition-colors ${
                        disliked
                          ? "border-rose-500 bg-rose-50 text-rose-700"
                          : "border-slate-200 text-slate-500 hover:border-rose-300 hover:text-rose-600"
                      }`}
                    >
                      <ThumbsDown className="h-3 w-3" aria-hidden />
                      Не интересно
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>

          <p className="text-[10px] text-slate-400">
            Показаны топ-{Math.min(MAX_VISIBLE, ranked.length)} из{" "}
            {ranked.length} новостей, отсортированные по вашим интересам и
            реакциям.
          </p>

          <AdaptationPanel />
        </div>
      )}
    </Tile>
  );
}
