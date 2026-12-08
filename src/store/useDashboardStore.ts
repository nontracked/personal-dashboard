"use client";

import { useSyncExternalStore } from "react";
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import { DISLIKE_PENALTY, LIKE_BOOST } from "@/lib/newsRanking";

export interface UserProfile {
  name: string;
  /** ISO date `YYYY-MM-DD` or null when not set yet */
  birthDate: string | null;
  interests: string[];
}

export interface Habit {
  id: string;
  title: string;
  /** ISO timestamp of creation */
  createdAt: string;
}

/** Cached horoscope/affirmation entry, keyed as `${YYYY-MM-DD}_${zodiac}` */
export interface EntertainmentCacheEntry {
  horoscope: string;
  affirmation: string;
  generatedAt: string;
}

/** Tarot state for a single day, keyed by `YYYY-MM-DD` */
export interface TarotDayState {
  /** Major Arcana card id (0–21), null until the user draws */
  cardId: number | null;
  drawnAt: string | null;
  rerollsUsed: number;
}

export interface DiceRoll {
  value: number;
  rolledAt: string;
}

/** Maximum number of extra Tarot draws allowed per day after the first one */
export const TAROT_REROLL_LIMIT = 1;

/** Base news-ranking weight assigned to a newly added interest tag */
export const DEFAULT_INTEREST_WEIGHT = 2;

interface DashboardState {
  // Profile
  profile: UserProfile;
  // Habits & calendar
  habits: Habit[];
  /** date key `YYYY-MM-DD` -> list of completed habit ids */
  completions: Record<string, string[]>;
  /** currently selected day in the calendar, `YYYY-MM-DD` */
  selectedDate: string;
  // Entertainment
  /** key `${YYYY-MM-DD}_${zodiac}` -> cached horoscope + affirmation */
  entertainmentCache: Record<string, EntertainmentCacheEntry>;
  /** date key `YYYY-MM-DD` -> tarot state for that day */
  tarotByDate: Record<string, TarotDayState>;
  lastDiceRoll: DiceRoll | null;
  // News adaptation
  interestWeights: Record<string, number>;
  likedNewsIds: string[];
  dislikedNewsIds: string[];

  // Actions — profile
  setProfile: (profile: UserProfile) => void;
  // Actions — habits
  addHabit: (habit: Habit) => void;
  removeHabit: (habitId: string) => void;
  toggleHabitCompletion: (date: string, habitId: string) => void;
  setSelectedDate: (date: string) => void;
  // Actions — entertainment
  setEntertainmentCache: (key: string, entry: EntertainmentCacheEntry) => void;
  setTarotForDate: (date: string, cardId: number) => void;
  rerollTarotForDate: (date: string, cardId: number) => boolean;
  setLastDiceRoll: (roll: DiceRoll) => void;
  // Actions — news adaptation
  setInterestWeight: (topic: string, weight: number) => void;
  adjustInterestWeight: (topic: string, delta: number) => void;
  /** Assign DEFAULT_INTEREST_WEIGHT to topics that have no weight yet */
  ensureInterestWeights: (topics: string[]) => void;
  resetInterestWeights: () => void;
  /**
   * Toggle a like on a news item; `tags` are the interests the item
   * matched — each gets LIKE_BOOST applied to its weight.
   */
  likeNews: (newsId: string, tags?: string[]) => void;
  /**
   * Toggle a dislike on a news item; `tags` are the interests the item
   * matched — each gets DISLIKE_PENALTY subtracted from its weight.
   */
  dislikeNews: (newsId: string, tags?: string[]) => void;
}

const initialProfile: UserProfile = {
  name: "",
  birthDate: null,
  interests: [],
};

export const useDashboardStore = create<DashboardState>()(
  persist(
    (set) => ({
      profile: initialProfile,
      habits: [],
      completions: {},
      selectedDate: "",
      entertainmentCache: {},
      tarotByDate: {},
      lastDiceRoll: null,
      interestWeights: {},
      likedNewsIds: [],
      dislikedNewsIds: [],

      setProfile: (profile) => set({ profile }),

      addHabit: (habit) => set((s) => ({ habits: [...s.habits, habit] })),

      removeHabit: (habitId) =>
        set((s) => {
          const completions = Object.fromEntries(
            Object.entries(s.completions).map(([date, ids]) => [
              date,
              ids.filter((id) => id !== habitId),
            ]),
          );
          return {
            habits: s.habits.filter((h) => h.id !== habitId),
            completions,
          };
        }),

      toggleHabitCompletion: (date, habitId) =>
        set((s) => {
          const done = s.completions[date] ?? [];
          const next = done.includes(habitId)
            ? done.filter((id) => id !== habitId)
            : [...done, habitId];
          return { completions: { ...s.completions, [date]: next } };
        }),

      setSelectedDate: (date) => set({ selectedDate: date }),

      setEntertainmentCache: (key, entry) =>
        set((s) => ({
          entertainmentCache: { ...s.entertainmentCache, [key]: entry },
        })),

      setTarotForDate: (date, cardId) =>
        set((s) => ({
          tarotByDate: {
            ...s.tarotByDate,
            [date]: {
              cardId,
              drawnAt: new Date().toISOString(),
              rerollsUsed: s.tarotByDate[date]?.rerollsUsed ?? 0,
            },
          },
        })),

      rerollTarotForDate: (date, cardId) => {
        let allowed = false;
        set((s) => {
          const prev = s.tarotByDate[date];
          if (!prev || prev.cardId == null || prev.rerollsUsed >= TAROT_REROLL_LIMIT) {
            return s;
          }
          allowed = true;
          return {
            tarotByDate: {
              ...s.tarotByDate,
              [date]: {
                cardId,
                drawnAt: new Date().toISOString(),
                rerollsUsed: prev.rerollsUsed + 1,
              },
            },
          };
        });
        return allowed;
      },

      setLastDiceRoll: (roll) => set({ lastDiceRoll: roll }),

      setInterestWeight: (topic, weight) =>
        set((s) => ({
          interestWeights: { ...s.interestWeights, [topic]: weight },
        })),

      adjustInterestWeight: (topic, delta) =>
        set((s) => ({
          interestWeights: {
            ...s.interestWeights,
            [topic]: (s.interestWeights[topic] ?? 0) + delta,
          },
        })),

      ensureInterestWeights: (topics) =>
        set((s) => {
          const interestWeights = { ...s.interestWeights };
          for (const topic of topics) {
            if (interestWeights[topic] === undefined) {
              interestWeights[topic] = DEFAULT_INTEREST_WEIGHT;
            }
          }
          return { interestWeights };
        }),

      resetInterestWeights: () =>
        set((s) => ({
          interestWeights: Object.fromEntries(
            s.profile.interests.map((t) => [t, DEFAULT_INTEREST_WEIGHT]),
          ),
          likedNewsIds: [],
          dislikedNewsIds: [],
        })),

      likeNews: (newsId, tags = []) =>
        set((s) => {
          const interestWeights = { ...s.interestWeights };
          if (s.likedNewsIds.includes(newsId)) {
            // un-like: revert the boost
            for (const t of tags) {
              interestWeights[t] =
                (interestWeights[t] ?? DEFAULT_INTEREST_WEIGHT) - LIKE_BOOST;
            }
            return {
              likedNewsIds: s.likedNewsIds.filter((id) => id !== newsId),
              interestWeights,
            };
          }
          for (const t of tags) {
            interestWeights[t] =
              (interestWeights[t] ?? DEFAULT_INTEREST_WEIGHT) + LIKE_BOOST;
          }
          return {
            likedNewsIds: [...s.likedNewsIds, newsId],
            dislikedNewsIds: s.dislikedNewsIds.filter((id) => id !== newsId),
            interestWeights,
          };
        }),

      dislikeNews: (newsId, tags = []) =>
        set((s) => {
          const interestWeights = { ...s.interestWeights };
          if (s.dislikedNewsIds.includes(newsId)) {
            // un-dislike: revert the penalty
            for (const t of tags) {
              interestWeights[t] =
                (interestWeights[t] ?? DEFAULT_INTEREST_WEIGHT) +
                DISLIKE_PENALTY;
            }
            return {
              dislikedNewsIds: s.dislikedNewsIds.filter(
                (id) => id !== newsId,
              ),
              interestWeights,
            };
          }
          for (const t of tags) {
            interestWeights[t] =
              (interestWeights[t] ?? DEFAULT_INTEREST_WEIGHT) -
              DISLIKE_PENALTY;
          }
          return {
            dislikedNewsIds: [...s.dislikedNewsIds, newsId],
            likedNewsIds: s.likedNewsIds.filter((id) => id !== newsId),
            interestWeights,
          };
        }),
    }),
    {
      name: "personal-dashboard",
      storage: createJSONStorage(() =>
        typeof window !== "undefined"
          ? window.localStorage
          : (undefined as unknown as Storage),
      ),
    },
  ),
);

/**
 * Returns `true` only after the persisted store has been rehydrated from
 * localStorage on the client. Components should render a stable
 * (non-persisted) placeholder while it is `false` to avoid hydration
 * mismatches between the SSR HTML and the first client render.
 */
export function useHydrated(): boolean {
  return useSyncExternalStore(
    (onStoreChange) =>
      useDashboardStore.persist.onFinishHydration(onStoreChange),
    () => useDashboardStore.persist.hasHydrated(),
    () => false,
  );
}
