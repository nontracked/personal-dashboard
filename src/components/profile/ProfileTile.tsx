"use client";

import { useState } from "react";
import { Check, Pencil, Plus, Sparkles, UserRound, X } from "lucide-react";
import { EmptyState, SkeletonLines, Tile } from "@/components/ui/Tile";
import { useDashboardStore, useHydrated } from "@/store/useDashboardStore";
import {
  formatAge,
  getAge,
  getZodiacSign,
  todayKey,
  validateBirthDate,
} from "@/lib/dateUtils";

const PRESET_INTERESTS = [
  "Технологии",
  "Наука",
  "Финансы",
  "Кино",
  "Игры",
  "Спорт",
  "Космос",
  "ИИ",
  "Дизайн",
];

export function ProfileTile({ className = "" }: { className?: string }) {
  const hydrated = useHydrated();
  const profile = useDashboardStore((s) => s.profile);
  const setProfile = useDashboardStore((s) => s.setProfile);
  const ensureInterestWeights = useDashboardStore(
    (s) => s.ensureInterestWeights,
  );

  const [editing, setEditing] = useState(false);
  const [name, setName] = useState("");
  const [birthDate, setBirthDate] = useState("");
  const [interests, setInterests] = useState<string[]>([]);
  const [customTag, setCustomTag] = useState("");
  const [birthError, setBirthError] = useState<string | null>(null);
  const [nameError, setNameError] = useState<string | null>(null);

  const startEditing = () => {
    setName(profile.name);
    setBirthDate(profile.birthDate ?? "");
    setInterests([...profile.interests]);
    setCustomTag("");
    setBirthError(null);
    setNameError(null);
    setEditing(true);
  };

  const handleBirthDateChange = (value: string) => {
    setBirthDate(value);
    setBirthError(validateBirthDate(value));
  };

  const toggleInterest = (tag: string) => {
    setInterests((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag],
    );
  };

  const addCustomTag = () => {
    const tag = customTag.trim();
    if (!tag) return;
    if (!interests.some((t) => t.toLowerCase() === tag.toLowerCase())) {
      setInterests((prev) => [...prev, tag]);
    }
    setCustomTag("");
  };

  const save = () => {
    const trimmedName = name.trim();
    if (!trimmedName) {
      setNameError("Введите имя");
      return;
    }
    if (birthError) return;
    setProfile({
      name: trimmedName,
      birthDate: birthDate || null,
      interests,
    });
    ensureInterestWeights(interests);
    setEditing(false);
  };

  const age = profile.birthDate ? getAge(profile.birthDate) : null;
  const zodiac = profile.birthDate ? getZodiacSign(profile.birthDate) : null;

  return (
    <Tile
      title="Профиль"
      icon={UserRound}
      iconClassName="bg-indigo-50 text-indigo-600"
      className={className}
    >
      {!hydrated ? (
        <SkeletonLines rows={5} />
      ) : editing ? (
        <form
          className="flex flex-1 flex-col gap-3"
          onSubmit={(e) => {
            e.preventDefault();
            save();
          }}
        >
          <div>
            <label
              htmlFor="profile-name"
              className="mb-1 block text-xs font-medium text-slate-500"
            >
              Имя
            </label>
            <input
              id="profile-name"
              type="text"
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                if (nameError) setNameError(null);
              }}
              placeholder="Как вас зовут?"
              className="w-full rounded-lg border border-slate-200 px-3 py-1.5 text-sm text-slate-900 outline-none transition-colors focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100"
            />
            {nameError ? (
              <p className="mt-1 text-xs text-rose-600">{nameError}</p>
            ) : null}
          </div>

          <div>
            <label
              htmlFor="profile-birthdate"
              className="mb-1 block text-xs font-medium text-slate-500"
            >
              Дата рождения
            </label>
            <input
              id="profile-birthdate"
              type="date"
              value={birthDate}
              max={todayKey()}
              onChange={(e) => handleBirthDateChange(e.target.value)}
              className="w-full rounded-lg border border-slate-200 px-3 py-1.5 text-sm text-slate-900 outline-none transition-colors focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100"
            />
            {birthError ? (
              <p className="mt-1 text-xs text-rose-600">{birthError}</p>
            ) : birthDate ? (
              <p className="mt-1 text-xs text-slate-400">
                {formatAge(getAge(birthDate))} · {getZodiacSign(birthDate)}
              </p>
            ) : null}
          </div>

          <div>
            <p className="mb-1.5 text-xs font-medium text-slate-500">
              Интересы
            </p>
            <div className="flex flex-wrap gap-1.5">
              {PRESET_INTERESTS.map((tag) => {
                const active = interests.includes(tag);
                return (
                  <button
                    key={tag}
                    type="button"
                    onClick={() => toggleInterest(tag)}
                    className={`rounded-full border px-2.5 py-1 text-xs font-medium transition-colors ${
                      active
                        ? "border-indigo-600 bg-indigo-600 text-white"
                        : "border-slate-200 bg-white text-slate-600 hover:border-indigo-300 hover:text-indigo-600"
                    }`}
                  >
                    {tag}
                  </button>
                );
              })}
            </div>
            {interests.filter((t) => !PRESET_INTERESTS.includes(t)).length >
            0 ? (
              <div className="mt-2 flex flex-wrap gap-1.5">
                {interests
                  .filter((t) => !PRESET_INTERESTS.includes(t))
                  .map((tag) => (
                    <span
                      key={tag}
                      className="inline-flex items-center gap-1 rounded-full border border-indigo-200 bg-indigo-50 px-2.5 py-1 text-xs font-medium text-indigo-700"
                    >
                      {tag}
                      <button
                        type="button"
                        onClick={() => toggleInterest(tag)}
                        aria-label={`Удалить интерес ${tag}`}
                        className="text-indigo-400 hover:text-indigo-700"
                      >
                        <X className="h-3 w-3" aria-hidden />
                      </button>
                    </span>
                  ))}
              </div>
            ) : null}
            <div className="mt-2 flex gap-1.5">
              <input
                type="text"
                value={customTag}
                onChange={(e) => setCustomTag(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    addCustomTag();
                  }
                }}
                placeholder="Свой интерес…"
                className="min-w-0 flex-1 rounded-lg border border-slate-200 px-3 py-1.5 text-sm text-slate-900 outline-none transition-colors focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100"
              />
              <button
                type="button"
                onClick={addCustomTag}
                disabled={!customTag.trim()}
                className="flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-slate-600 transition-colors hover:border-indigo-300 hover:text-indigo-600 disabled:opacity-40"
              >
                <Plus className="h-3.5 w-3.5" aria-hidden />
                Добавить
              </button>
            </div>
          </div>

          <div className="mt-auto flex gap-2 pt-1">
            <button
              type="submit"
              className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-medium text-white transition-colors hover:bg-indigo-500"
            >
              <Check className="h-3.5 w-3.5" aria-hidden />
              Сохранить
            </button>
            <button
              type="button"
              onClick={() => setEditing(false)}
              className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-600 transition-colors hover:bg-slate-50"
            >
              Отмена
            </button>
          </div>
        </form>
      ) : profile.name ? (
        <div className="flex flex-1 flex-col">
          <div className="flex items-start justify-between gap-2">
            <div>
              <p className="text-lg font-semibold text-slate-900">
                {profile.name}
              </p>
              <p className="mt-0.5 text-sm text-slate-500">
                {age !== null ? (
                  <>
                    {formatAge(age)}
                    {zodiac ? (
                      <>
                        {" · "}
                        <span className="inline-flex items-center gap-1">
                          <Sparkles
                            className="h-3.5 w-3.5 text-amber-500"
                            aria-hidden
                          />
                          {zodiac}
                        </span>
                      </>
                    ) : null}
                  </>
                ) : (
                  "Дата рождения не указана"
                )}
              </p>
            </div>
            <button
              type="button"
              onClick={startEditing}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-slate-600 transition-colors hover:border-indigo-300 hover:text-indigo-600"
            >
              <Pencil className="h-3.5 w-3.5" aria-hidden />
              Изменить
            </button>
          </div>
          {profile.interests.length > 0 ? (
            <div className="mt-3 flex flex-wrap gap-1.5">
              {profile.interests.map((tag) => (
                <span
                  key={tag}
                  className="rounded-full border border-indigo-100 bg-indigo-50 px-2.5 py-0.5 text-xs font-medium text-indigo-700"
                >
                  {tag}
                </span>
              ))}
            </div>
          ) : (
            <p className="mt-3 text-xs text-slate-400">
              Интересы не выбраны — лента новостей будет общей.
            </p>
          )}
        </div>
      ) : (
        <div className="flex flex-1 flex-col gap-3">
          <EmptyState
            title="Профиль не заполнен"
            hint="Укажите имя, дату рождения и интересы — лента новостей адаптируется под них"
          />
          <button
            type="button"
            onClick={startEditing}
            className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-medium text-white transition-colors hover:bg-indigo-500"
          >
            <Pencil className="h-3.5 w-3.5" aria-hidden />
            Заполнить профиль
          </button>
        </div>
      )}
    </Tile>
  );
}
