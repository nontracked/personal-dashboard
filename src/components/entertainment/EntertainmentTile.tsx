"use client";

import { useEffect, useState } from "react";
import { parseISO } from "date-fns";
import {
  Dices,
  Moon,
  Quote,
  RefreshCw,
  Sparkles,
  Wand2,
} from "lucide-react";
import { SkeletonLines, Tile } from "@/components/ui/Tile";
import {
  TAROT_REROLL_LIMIT,
  useDashboardStore,
  useHydrated,
} from "@/store/useDashboardStore";
import { formatRu, getZodiacSign, todayKey } from "@/lib/dateUtils";
import {
  DICE_PIPS,
  DICE_READINGS,
  drawTarotCard,
  getAffirmationFor,
  getHoroscopeFor,
  getTarotCardById,
  rollDice,
} from "@/lib/entertainmentData";

function DiceFace({ value, small = false }: { value: number; small?: boolean }) {
  const pips = DICE_PIPS[value] ?? [];
  return (
    <span
      className={`grid grid-cols-3 rounded-lg border border-slate-300 bg-white ${
        small ? "h-8 w-8 p-1" : "h-12 w-12 p-1.5"
      } ${small ? "gap-0.5" : "gap-1"}`}
      role="img"
      aria-label={`Кубик: ${value}`}
    >
      {Array.from({ length: 9 }, (_, i) => (
        <span
          key={i}
          className={`rounded-full ${
            pips.includes(i) ? "bg-slate-800" : "bg-transparent"
          }`}
        />
      ))}
    </span>
  );
}

export function EntertainmentTile({ className = "" }: { className?: string }) {
  const hydrated = useHydrated();
  const birthDate = useDashboardStore((s) => s.profile.birthDate);
  const selectedDate = useDashboardStore((s) => s.selectedDate);
  const entertainmentCache = useDashboardStore((s) => s.entertainmentCache);
  const setEntertainmentCache = useDashboardStore(
    (s) => s.setEntertainmentCache,
  );
  const tarotByDate = useDashboardStore((s) => s.tarotByDate);
  const setTarotForDate = useDashboardStore((s) => s.setTarotForDate);
  const rerollTarotForDate = useDashboardStore((s) => s.rerollTarotForDate);
  const lastDiceRoll = useDashboardStore((s) => s.lastDiceRoll);
  const setLastDiceRoll = useDashboardStore((s) => s.setLastDiceRoll);

  const effectiveKey = selectedDate || todayKey();
  const selected = parseISO(effectiveKey);
  const zodiac = birthDate ? getZodiacSign(birthDate) : null;

  const tarot = tarotByDate[effectiveKey];
  const card = tarot?.cardId != null ? getTarotCardById(tarot.cardId) : null;
  const rerollsLeft = TAROT_REROLL_LIMIT - (tarot?.rerollsUsed ?? 0);

  const [rolling, setRolling] = useState(false);
  const [displayValue, setDisplayValue] = useState(lastDiceRoll?.value ?? 6);

  // Persist the deterministic horoscope/affirmation for `${date}_${zodiac}`
  useEffect(() => {
    if (!hydrated || !zodiac) return;
    const key = `${effectiveKey}_${zodiac}`;
    if (!entertainmentCache[key]) {
      setEntertainmentCache(key, {
        horoscope: getHoroscopeFor(zodiac, effectiveKey),
        affirmation: getAffirmationFor(effectiveKey),
        generatedAt: new Date().toISOString(),
      });
    }
  }, [
    hydrated,
    zodiac,
    effectiveKey,
    entertainmentCache,
    setEntertainmentCache,
  ]);

  const drawCard = () => {
    setTarotForDate(effectiveKey, drawTarotCard().id);
  };

  const rerollCard = () => {
    if (tarot?.cardId == null) return;
    rerollTarotForDate(effectiveKey, drawTarotCard(tarot.cardId).id);
  };

  const roll = () => {
    if (rolling) return;
    setRolling(true);
    let ticks = 0;
    const iv = window.setInterval(() => {
      setDisplayValue(1 + Math.floor(Math.random() * 6));
      if (++ticks >= 7) {
        window.clearInterval(iv);
        const value = rollDice();
        setDisplayValue(value);
        setLastDiceRoll({ value, rolledAt: new Date().toISOString() });
        setRolling(false);
      }
    }, 90);
  };

  return (
    <Tile
      title="Развлечения"
      icon={Sparkles}
      iconClassName="bg-amber-50 text-amber-600"
      badge="Развлекательный контент"
      className={className}
    >
      {!hydrated ? (
        <SkeletonLines rows={8} />
      ) : (
        <div className="flex flex-1 flex-col gap-4">
          <p className="rounded-lg border border-amber-100 bg-amber-50/60 px-3 py-1.5 text-[11px] leading-snug text-amber-700">
            Развлекательный контент. Не является прогнозом или рекомендацией.
          </p>

          {/* ── Блок 1: Гороскоп и установка дня ─────────────────────── */}
          <section>
            <div className="mb-2 flex items-center gap-2">
              <Wand2 className="h-4 w-4 text-amber-500" aria-hidden />
              <h3 className="text-sm font-semibold text-slate-900">
                Гороскоп и установка
              </h3>
              <span className="ml-auto text-[11px] capitalize text-slate-400">
                {formatRu(selected, "d MMMM")}
              </span>
            </div>
            {zodiac ? (
              <p className="text-xs leading-relaxed text-slate-600">
                <span className="font-medium text-amber-700">
                  {zodiac} ·{" "}
                </span>
                {getHoroscopeFor(zodiac, effectiveKey)}
              </p>
            ) : (
              <p className="rounded-lg border border-dashed border-slate-200 bg-slate-50/60 px-3 py-2 text-xs leading-relaxed text-slate-500">
                Укажите дату рождения в профиле, чтобы увидеть персональный
                гороскоп — а пока держите общую установку дня.
              </p>
            )}
            <p className="mt-2 flex gap-1.5 rounded-lg bg-indigo-50/60 px-3 py-2 text-xs italic leading-relaxed text-indigo-800">
              <Quote className="mt-0.5 h-3 w-3 shrink-0 text-indigo-400" aria-hidden />
              {getAffirmationFor(effectiveKey)}
            </p>
          </section>

          {/* ── Блок 2: Карта Таро дня ────────────────────────────────── */}
          <section className="border-t border-slate-100 pt-3">
            <div className="mb-2 flex items-center gap-2">
              <Moon className="h-4 w-4 text-violet-500" aria-hidden />
              <h3 className="text-sm font-semibold text-slate-900">
                Карта Таро дня
              </h3>
            </div>

            {card ? (
              <div
                key={`${effectiveKey}_${card.id}_${tarot?.rerollsUsed}`}
                className="animate-card-flip flex items-start gap-3 rounded-xl border border-violet-200 bg-gradient-to-br from-violet-50 to-indigo-50 p-3"
              >
                <span
                  className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg bg-white text-2xl shadow-sm"
                  role="img"
                  aria-label={card.name}
                >
                  {card.emoji}
                </span>
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-violet-900">
                    {card.name}
                  </p>
                  <p className="mt-0.5 text-xs leading-relaxed text-slate-600">
                    {card.meaning}
                  </p>
                  <div className="mt-1.5 flex flex-wrap gap-1">
                    {card.keywords.map((k) => (
                      <span
                        key={k}
                        className="rounded-full bg-violet-100/80 px-2 py-0.5 text-[10px] font-medium text-violet-700"
                      >
                        {k}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            ) : (
              <div className="flex items-center gap-3 rounded-xl border border-dashed border-violet-200 bg-violet-50/40 p-3">
                <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg border border-violet-300 bg-gradient-to-br from-violet-600 to-indigo-600 text-violet-100 shadow-sm">
                  <Moon className="h-5 w-5" aria-hidden />
                </span>
                <p className="text-xs leading-relaxed text-slate-500">
                  Карта лежит рубашкой вверх — результат скрыт, пока вы её не
                  вытянете.
                </p>
              </div>
            )}

            <div className="mt-2 flex items-center gap-2">
              {!card ? (
                <button
                  type="button"
                  onClick={drawCard}
                  className="rounded-lg bg-violet-600 px-3 py-1.5 text-xs font-medium text-white transition-colors hover:bg-violet-500"
                >
                  Вытянуть карту
                </button>
              ) : rerollsLeft > 0 ? (
                <button
                  type="button"
                  onClick={rerollCard}
                  className="inline-flex items-center gap-1 rounded-lg border border-violet-300 px-3 py-1.5 text-xs font-medium text-violet-700 transition-colors hover:bg-violet-50"
                >
                  <RefreshCw className="h-3 w-3" aria-hidden />
                  Пересдать (осталась {rerollsLeft})
                </button>
              ) : (
                <span className="text-[11px] text-slate-400">
                  Пересдача на этот день уже использована.
                </span>
              )}
            </div>
            <p className="mt-1.5 text-[11px] leading-snug text-slate-400">
              Карта вытягивается 1 раз на выбранную дату. Доступна{" "}
              {TAROT_REROLL_LIMIT} пересдача в день.
            </p>
          </section>

          {/* ── Блок 3: Виртуальный кубик ─────────────────────────────── */}
          <section className="border-t border-slate-100 pt-3">
            <div className="mb-2 flex items-center gap-2">
              <Dices className="h-4 w-4 text-emerald-500" aria-hidden />
              <h3 className="text-sm font-semibold text-slate-900">
                Виртуальный кубик
              </h3>
            </div>

            <div className="flex items-center gap-3">
              <span className={rolling ? "animate-dice-shake" : ""}>
                {lastDiceRoll || rolling ? (
                  <DiceFace
                    value={rolling ? displayValue : (lastDiceRoll?.value ?? 1)}
                  />
                ) : (
                  <span className="flex h-12 w-12 items-center justify-center rounded-lg border border-dashed border-slate-300 text-slate-300">
                    <Dices className="h-5 w-5" aria-hidden />
                  </span>
                )}
              </span>
              <div className="min-w-0 flex-1">
                {rolling ? (
                  <p className="text-xs text-slate-500">Кубик катится…</p>
                ) : lastDiceRoll ? (
                  <>
                    <p className="text-xs leading-relaxed text-slate-600">
                      {DICE_READINGS[lastDiceRoll.value]}
                    </p>
                    <p className="mt-0.5 text-[10px] text-slate-400">
                      Последний бросок:{" "}
                      {formatRu(parseISO(lastDiceRoll.rolledAt), "d MMM, HH:mm")}
                    </p>
                  </>
                ) : (
                  <p className="text-xs leading-relaxed text-slate-500">
                    Грани ещё не бросались — результат появится после первого
                    броска.
                  </p>
                )}
              </div>
            </div>

            <div className="mt-2">
              <button
                type="button"
                onClick={roll}
                disabled={rolling}
                className="rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-medium text-white transition-colors hover:bg-emerald-500 disabled:opacity-50"
              >
                {lastDiceRoll ? "Бросить ещё раз" : "Бросить кубик"}
              </button>
            </div>
            <p className="mt-1.5 text-[11px] leading-snug text-slate-400">
              Кубик можно бросать без ограничений — отображается актуальный
              последний бросок.
            </p>
          </section>
        </div>
      )}
    </Tile>
  );
}
