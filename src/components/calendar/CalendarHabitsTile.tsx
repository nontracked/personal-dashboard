"use client";

import { useState } from "react";
import { addMonths, getDay, isSameDay, isToday, parseISO } from "date-fns";
import {
  CalendarCheck2,
  Check,
  ChevronLeft,
  ChevronRight,
  Plus,
  Trash2,
} from "lucide-react";
import { SkeletonLines, Tile } from "@/components/ui/Tile";
import { useDashboardStore, useHydrated } from "@/store/useDashboardStore";
import {
  dayKey,
  formatRu,
  getMonthGrid,
  lastDays,
  todayKey,
  WEEKDAY_LABELS,
} from "@/lib/dateUtils";

export function CalendarHabitsTile({ className = "" }: { className?: string }) {
  const hydrated = useHydrated();
  const habits = useDashboardStore((s) => s.habits);
  const completions = useDashboardStore((s) => s.completions);
  const selectedDate = useDashboardStore((s) => s.selectedDate);
  const setSelectedDate = useDashboardStore((s) => s.setSelectedDate);
  const addHabit = useDashboardStore((s) => s.addHabit);
  const removeHabit = useDashboardStore((s) => s.removeHabit);
  const toggleHabitCompletion = useDashboardStore(
    (s) => s.toggleHabitCompletion,
  );

  const effectiveKey = selectedDate || todayKey();
  const selected = parseISO(effectiveKey);
  const [month, setMonth] = useState<Date>(() => selected);
  const [newHabit, setNewHabit] = useState("");
  const [habitError, setHabitError] = useState<string | null>(null);

  const grid = getMonthGrid(month);
  const doneToday = completions[effectiveKey] ?? [];
  const history = lastDays(selected, 7);

  const selectDay = (day: Date) => {
    setSelectedDate(dayKey(day));
  };

  const goToday = () => {
    const now = new Date();
    setMonth(now);
    setSelectedDate(todayKey(now));
  };

  const submitHabit = () => {
    const title = newHabit.trim();
    if (!title) {
      setHabitError("Введите название привычки");
      return;
    }
    addHabit({
      id: crypto.randomUUID(),
      title,
      createdAt: new Date().toISOString(),
    });
    setNewHabit("");
    setHabitError(null);
  };

  return (
    <Tile
      title="Календарь и привычки"
      icon={CalendarCheck2}
      iconClassName="bg-emerald-50 text-emerald-600"
      className={className}
    >
      {!hydrated ? (
        <SkeletonLines rows={8} />
      ) : (
        <div className="flex flex-1 flex-col gap-4">
          {/* Calendar */}
          <div>
            <div className="mb-2 flex items-center justify-between">
              <button
                type="button"
                onClick={() => setMonth((m) => addMonths(m, -1))}
                aria-label="Предыдущий месяц"
                className="rounded-lg p-1.5 text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900"
              >
                <ChevronLeft className="h-4 w-4" aria-hidden />
              </button>
              <p className="text-sm font-semibold capitalize text-slate-900">
                {grid.label}
              </p>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={goToday}
                  className="rounded-lg border border-slate-200 px-2 py-1 text-[11px] font-medium text-slate-600 transition-colors hover:border-indigo-300 hover:text-indigo-600"
                >
                  Сегодня
                </button>
                <button
                  type="button"
                  onClick={() => setMonth((m) => addMonths(m, 1))}
                  aria-label="Следующий месяц"
                  className="rounded-lg p-1.5 text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900"
                >
                  <ChevronRight className="h-4 w-4" aria-hidden />
                </button>
              </div>
            </div>

            <div className="grid grid-cols-7 gap-1">
              {WEEKDAY_LABELS.map((d) => (
                <span
                  key={d}
                  className="pb-1 text-center text-[10px] font-medium uppercase text-slate-400"
                >
                  {d}
                </span>
              ))}
              {Array.from({ length: grid.leadingBlanks }, (_, i) => (
                <span key={`blank-${i}`} />
              ))}
              {grid.days.map((day) => {
                const key = dayKey(day);
                const doneCount = completions[key]?.length ?? 0;
                const isSelected = isSameDay(day, selected);
                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => selectDay(day)}
                    title={
                      doneCount > 0
                        ? `Выполнено привычек: ${doneCount}`
                        : undefined
                    }
                    className={`relative flex aspect-square items-center justify-center rounded-lg text-sm transition-colors ${
                      isSelected
                        ? "bg-indigo-600 font-semibold text-white"
                        : "text-slate-700 hover:bg-slate-100"
                    } ${isToday(day) && !isSelected ? "ring-1 ring-indigo-400" : ""}`}
                  >
                    {day.getDate()}
                    {doneCount > 0 ? (
                      <span
                        className={`absolute bottom-1 h-1 w-1 rounded-full ${
                          isSelected ? "bg-white" : "bg-emerald-500"
                        }`}
                      />
                    ) : null}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Habit tracker for selectedDate */}
          <div className="flex flex-1 flex-col border-t border-slate-100 pt-3">
            <div className="mb-2 flex items-baseline justify-between gap-2">
              <p className="text-sm font-medium capitalize text-slate-900">
                {formatRu(selected, "d MMMM, EEEE")}
              </p>
              <p className="text-xs text-slate-500">
                Выполнено {doneToday.length} из {habits.length}
              </p>
            </div>

            {habits.length > 0 ? (
              <div
                className="mb-3 h-1.5 overflow-hidden rounded-full bg-slate-100"
                role="progressbar"
                aria-valuenow={doneToday.length}
                aria-valuemax={habits.length}
              >
                <div
                  className="h-full rounded-full bg-emerald-500 transition-all"
                  style={{
                    width: `${Math.round(
                      (doneToday.length / habits.length) * 100,
                    )}%`,
                  }}
                />
              </div>
            ) : null}

            <form
              className="mb-2 flex gap-1.5"
              onSubmit={(e) => {
                e.preventDefault();
                submitHabit();
              }}
            >
              <input
                type="text"
                value={newHabit}
                onChange={(e) => {
                  setNewHabit(e.target.value);
                  if (habitError) setHabitError(null);
                }}
                placeholder="Новая привычка…"
                className="min-w-0 flex-1 rounded-lg border border-slate-200 px-3 py-1.5 text-sm text-slate-900 outline-none transition-colors focus:border-emerald-400 focus:ring-2 focus:ring-emerald-100"
              />
              <button
                type="submit"
                className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-2.5 py-1.5 text-xs font-medium text-white transition-colors hover:bg-emerald-500"
              >
                <Plus className="h-3.5 w-3.5" aria-hidden />
                Добавить
              </button>
            </form>
            {habitError ? (
              <p className="mb-2 text-xs text-rose-600">{habitError}</p>
            ) : null}

            {habits.length === 0 ? (
              <p className="py-3 text-center text-xs text-slate-400">
                Пока нет привычек — добавьте первую выше.
              </p>
            ) : (
              <ul className="flex flex-col gap-0.5">
                {habits.map((habit) => {
                  const done = doneToday.includes(habit.id);
                  return (
                    <li
                      key={habit.id}
                      className="group flex items-center gap-2 rounded-lg px-1.5 py-1.5 transition-colors hover:bg-slate-50"
                    >
                      <button
                        type="button"
                        role="checkbox"
                        aria-checked={done}
                        aria-label={`Отметить «${habit.title}»`}
                        onClick={() =>
                          toggleHabitCompletion(effectiveKey, habit.id)
                        }
                        className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-md border transition-colors ${
                          done
                            ? "border-emerald-500 bg-emerald-500 text-white"
                            : "border-slate-300 bg-white text-transparent hover:border-emerald-400"
                        }`}
                      >
                        <Check className="h-3.5 w-3.5" aria-hidden />
                      </button>
                      <span
                        className={`min-w-0 flex-1 truncate text-sm ${
                          done
                            ? "text-slate-400 line-through"
                            : "text-slate-700"
                        }`}
                      >
                        {habit.title}
                      </span>
                      <button
                        type="button"
                        onClick={() => removeHabit(habit.id)}
                        aria-label={`Удалить привычку «${habit.title}»`}
                        className="rounded-md p-1 text-slate-300 opacity-0 transition-all hover:bg-rose-50 hover:text-rose-500 group-hover:opacity-100"
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden />
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}

            {/* 7-day history */}
            {habits.length > 0 ? (
              <div className="mt-3 border-t border-slate-100 pt-3">
                <p className="mb-2 text-[11px] font-medium uppercase tracking-wide text-slate-400">
                  Последние 7 дней
                </p>
                <div className="grid grid-cols-7 gap-1">
                  {history.map((day) => {
                    const key = dayKey(day);
                    const done = completions[key]?.length ?? 0;
                    const pct = Math.round((done / habits.length) * 100);
                    const isSelected = key === effectiveKey;
                    return (
                      <button
                        key={key}
                        type="button"
                        onClick={() => selectDay(day)}
                        title={`${formatRu(day, "d MMM")}: ${done} из ${habits.length}`}
                        className={`flex flex-col items-center gap-1 rounded-lg py-1.5 transition-colors ${
                          isSelected ? "bg-indigo-50" : "hover:bg-slate-50"
                        }`}
                      >
                        <span
                          className={`text-[10px] uppercase ${
                            isSelected ? "text-indigo-600" : "text-slate-400"
                          }`}
                        >
                          {
                            WEEKDAY_LABELS[
                              (getDay(day) + 6) % 7
                            ]
                          }
                        </span>
                        <span className="flex h-7 w-2 items-end overflow-hidden rounded-full bg-slate-100">
                          <span
                            className="w-full rounded-full bg-emerald-500 transition-all"
                            style={{ height: `${pct}%` }}
                          />
                        </span>
                        <span
                          className={`text-[10px] ${
                            isSelected
                              ? "font-semibold text-indigo-600"
                              : "text-slate-500"
                          }`}
                        >
                          {day.getDate()}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            ) : null}
          </div>
        </div>
      )}
    </Tile>
  );
}
