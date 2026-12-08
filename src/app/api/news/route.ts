import type { NextRequest } from "next/server";
import Parser from "rss-parser";
import type { NewsItem } from "@/lib/newsRanking";

export const dynamic = "force-dynamic";

interface SourceDef {
  name: string;
  url: string;
}

const SOURCES: SourceDef[] = [
  { name: "Хабр", url: "https://habr.com/ru/rss/articles/" },
  { name: "РБК", url: "https://rssexport.rbc.ru/rbcnews/news/30/full.rss" },
  { name: "N+1", url: "https://nplus1.ru/rss" },
  { name: "IXBT", url: "https://www.ixbt.com/export/news.rss" },
];

const parser = new Parser({
  timeout: 8000,
  headers: {
    "User-Agent":
      "personal-dashboard/1.0 (+https://github.com/nontracked/personal-dashboard)",
  },
});

const MAX_ITEMS_PER_SOURCE = 15;

function stripHtml(html: string): string {
  return html
    .replace(/<[^>]*>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&rsquo;|&lsquo;/g, "'")
    .replace(/&laquo;|&raquo;/g, '"')
    .replace(/&mdash;|&ndash;/g, "—")
    .replace(/&hellip;/g, "…")
    .replace(/\s+/g, " ")
    .trim();
}

function truncate(text: string, max = 220): string {
  if (text.length <= max) return text;
  return `${text.slice(0, max).replace(/\s+\S*$/, "")}…`;
}

async function fetchSource(source: SourceDef): Promise<NewsItem[]> {
  const feed = await parser.parseURL(source.url);
  return (feed.items ?? [])
    .filter((item) => item.title && item.link)
    .slice(0, MAX_ITEMS_PER_SOURCE)
    .map((item, i) => ({
      id: item.guid || item.link || `${source.name}:${item.title}:${i}`,
      title: item.title!.trim(),
      source: source.name,
      link: item.link!,
      pubDate: item.isoDate ?? item.pubDate ?? new Date().toISOString(),
      snippet: truncate(
        stripHtml(item.contentSnippet ?? item.content ?? item.summary ?? ""),
      ),
      categories: (item.categories ?? []).map((c) =>
        typeof c === "string" ? c : String(c),
      ),
    }));
}

export async function GET(request: NextRequest) {
  // Demo helper: force the error state to test the UI
  if (request.nextUrl.searchParams.get("simulateError") === "1") {
    return Response.json(
      {
        error:
          "Демонстрационный режим: источники новостей временно недоступны.",
        sources: SOURCES.map((s) => ({ name: s.name, ok: false, count: 0 })),
      },
      { status: 503 },
    );
  }

  const results = await Promise.allSettled(
    SOURCES.map((s) => fetchSource(s)),
  );

  const items: NewsItem[] = [];
  const sources: { name: string; ok: boolean; count: number }[] = [];

  results.forEach((result, i) => {
    const name = SOURCES[i].name;
    if (result.status === "fulfilled" && result.value.length > 0) {
      items.push(...result.value);
      sources.push({ name, ok: true, count: result.value.length });
    } else {
      sources.push({ name, ok: false, count: 0 });
    }
  });

  if (items.length === 0) {
    const failed = sources.map((s) => s.name).join(", ");
    return Response.json(
      {
        error: `Не удалось загрузить новости: все источники недоступны (${failed}). Проверьте подключение к интернету и попробуйте позже.`,
        sources,
      },
      { status: 502 },
    );
  }

  return Response.json({
    items,
    sources,
    fetchedAt: new Date().toISOString(),
  });
}
