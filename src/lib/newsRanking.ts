/**
 * Transparent news ranking: scores every item against the user's
 * interests and feedback, and produces a human-readable `reasons` list
 * explaining why each item was selected.
 */

export interface NewsItem {
  id: string;
  title: string;
  source: string;
  link: string;
  pubDate: string;
  snippet: string;
  categories: string[];
}

export interface RankedNewsItem extends NewsItem {
  score: number;
  /** Human-readable explanations of why the item was ranked this way */
  reasons: string[];
}

/** Weight added to each matched interest when the user likes an item */
export const LIKE_BOOST = 1.5;
/** Weight subtracted from each matched interest when the user dislikes */
export const DISLIKE_PENALTY = 2;
/** Large negative offset that sinks a disliked item to the bottom */
const DISLIKED_SINK = 100;
/** Weight assumed for an interest that has no stored weight yet */
const FALLBACK_INTEREST_WEIGHT = 2;

/** Keyword stems per preset interest tag (matched case-insensitively) */
const INTEREST_KEYWORDS: Record<string, readonly string[]> = {
  Технологии: [
    "технолог",
    "софт",
    "разработ",
    "программ",
    "код",
    "гаджет",
    "смартфон",
    "приложен",
    "айти",
    "it-",
  ],
  Наука: [
    "наук",
    "учён",
    "учен",
    "исследован",
    "физик",
    "биолог",
    "химик",
    "открыти",
  ],
  Финансы: [
    "финанс",
    "эконом",
    "рубл",
    "доллар",
    "банк",
    "инвест",
    "рынок",
    "акци",
    "курс",
    "бюджет",
  ],
  Кино: ["кино", "фильм", "сериал", "режисс", "актёр", "актер", "премьер"],
  Игры: [
    "игр",
    "гейм",
    "playstation",
    "xbox",
    "nintendo",
    "консоль",
    "киберспорт",
  ],
  Спорт: [
    "спорт",
    "футбол",
    "хоккей",
    "матч",
    "олимп",
    "чемпион",
    "трениров",
    "гол",
  ],
  Космос: [
    "космос",
    "орбит",
    "ракет",
    "лун",
    "марс",
    "телескоп",
    "спутник",
    "астроном",
    "мкс",
    "nasa",
  ],
  ИИ: [
    "ии",
    "нейросет",
    "нейрон",
    "gpt",
    "llm",
    "искусственн",
    "машинн",
    "openai",
    "chatbot",
    "модель язык",
  ],
  Дизайн: [
    "дизайн",
    "интерфейс",
    "ux",
    "ui",
    "типограф",
    "шрифт",
    "брендинг",
    "иллюстрац",
  ],
};

/** Keyword stems used for matching an interest tag */
export function keywordsForInterest(tag: string): string[] {
  const preset = INTEREST_KEYWORDS[tag];
  if (preset) return [...preset];
  const lower = tag.toLowerCase().trim();
  return lower ? [lower] : [];
}

function haystackOf(item: NewsItem): string {
  return [item.title, item.snippet, ...item.categories]
    .join(" ")
    .toLowerCase();
}

/** Interests whose keywords appear in the item's title/snippet/categories */
export function matchedInterests(
  item: NewsItem,
  interests: string[],
): string[] {
  const haystack = haystackOf(item);
  return interests.filter((tag) =>
    keywordsForInterest(tag).some((kw) => kw && haystack.includes(kw)),
  );
}

function fmtWeight(w: number): string {
  const v = Math.round(w * 10) / 10;
  return v > 0 ? `+${v}` : `${v}`;
}

export interface RankInput {
  interests: string[];
  interestWeights: Record<string, number>;
  likedNewsIds: string[];
  dislikedNewsIds: string[];
}

/**
 * Score and explain every item. Returned list is sorted by score desc,
 * then by publication date desc. Disliked items sink to the bottom.
 */
export function rankNews(
  items: NewsItem[],
  { interests, interestWeights, likedNewsIds, dislikedNewsIds }: RankInput,
): RankedNewsItem[] {
  return items
    .map((item) => {
      const reasons: string[] = [];
      let score = 0;

      const matched = matchedInterests(item, interests);
      if (matched.length === 0) {
        reasons.push(
          "Свежая публикация из общей ленты (базовый приоритет)",
        );
      } else {
        for (const tag of matched) {
          const weight =
            interestWeights[tag] ?? FALLBACK_INTEREST_WEIGHT;
          score += weight;
          reasons.push(
            `Совпадение по интересу: ${tag} (${fmtWeight(weight)})`,
          );
        }
      }

      if (likedNewsIds.includes(item.id)) {
        score += LIKE_BOOST;
        reasons.push(`Усилено вашей реакцией «Интересно» (+${LIKE_BOOST})`);
      }
      if (dislikedNewsIds.includes(item.id)) {
        score -= DISLIKED_SINK;
        reasons.push(
          `Опущено вниз вашей реакцией «Не интересно» (−${DISLIKE_PENALTY} к весам совпавших тем)`,
        );
      }

      return { ...item, score, reasons };
    })
    .sort(
      (a, b) =>
        b.score - a.score ||
        Date.parse(b.pubDate) - Date.parse(a.pubDate),
    );
}
