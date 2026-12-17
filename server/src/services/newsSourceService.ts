import { prisma } from '../config/db';

export type NewsTopic = 'all' | 'webdev' | 'ai' | 'gamedev';

export interface NewsCandidate {
  title: string;
  summary: string;
  url: string;
  sourceName: string;
  coverImage: string | null;
  tags: string[];
  publishedAt: string | null;
}

const REQUEST_TIMEOUT_MS = 8000;

const DEVTO_TAGS_BY_TOPIC: Record<NewsTopic, string[]> = {
  all: ['typescript', 'ai', 'gamedev'],
  webdev: ['typescript', 'react', 'nodejs'],
  ai: ['ai', 'machinelearning'],
  gamedev: ['gamedev', 'godot'],
};

const RSS_FEEDS_BY_TOPIC: Record<NewsTopic, Array<{ name: string; url: string; tag: string }>> = {
  all: [
    { name: 'freeCodeCamp', url: 'https://www.freecodecamp.org/news/rss/', tag: 'webdev' },
    { name: 'Godot Engine', url: 'https://godotengine.org/rss.xml', tag: 'gamedev' },
  ],
  webdev: [{ name: 'freeCodeCamp', url: 'https://www.freecodecamp.org/news/rss/', tag: 'webdev' }],
  ai: [{ name: 'freeCodeCamp AI', url: 'https://www.freecodecamp.org/news/tag/ai/rss/', tag: 'ai' }],
  gamedev: [{ name: 'Godot Engine', url: 'https://godotengine.org/rss.xml', tag: 'gamedev' }],
};

function isValidHttpUrl(value: unknown): value is string {
  if (typeof value !== 'string' || !value.trim()) return false;
  try {
    const parsed = new URL(value.trim());
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

function normalizeUrl(rawUrl: string): string {
  try {
    const parsed = new URL(rawUrl.trim());
    for (const key of Array.from(parsed.searchParams.keys())) {
      if (key.toLowerCase().startsWith('utm_')) {
        parsed.searchParams.delete(key);
      }
    }
    return parsed.toString().replace(/\/+$/, '');
  } catch {
    return rawUrl.trim();
  }
}

function stripHtml(raw: string): string {
  return raw
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;/gi, "'")
    .replace(/\s+/g, ' ')
    .trim();
}

function extractXmlTag(block: string, tagName: string): string {
  const regex = new RegExp(`<${tagName}[^>]*>([\\s\\S]*?)<\\/${tagName}>`, 'i');
  const match = block.match(regex);
  return match ? stripHtml(match[1]) : '';
}

function extractMediaImage(block: string): string | null {
  const mediaMatch =
    block.match(/<media:content[^>]+url=["']([^"']+)["']/i) ||
    block.match(/<enclosure[^>]+url=["']([^"']+)["'][^>]+type=["']image\//i) ||
    block.match(/<img[^>]+src=["']([^"']+)["']/i);
  if (mediaMatch && isValidHttpUrl(mediaMatch[1])) {
    return mediaMatch[1];
  }
  return null;
}

async function fetchJson<T>(url: string): Promise<T | null> {
  try {
    const res = await fetch(url, {
      headers: { Accept: 'application/json', 'User-Agent': 'Kodexi-NewsBot/1.0' },
      signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
    });
    if (!res.ok) return null;
    return (await res.json()) as T;
  } catch {
    return null;
  }
}

async function fetchText(url: string): Promise<string | null> {
  try {
    const res = await fetch(url, {
      headers: { Accept: 'application/rss+xml, application/xml, text/xml', 'User-Agent': 'Kodexi-NewsBot/1.0' },
      signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
    });
    if (!res.ok) return null;
    return await res.text();
  } catch {
    return null;
  }
}

interface DevToArticle {
  title?: string;
  description?: string;
  url?: string;
  cover_image?: string | null;
  social_image?: string | null;
  tag_list?: string[];
  published_at?: string;
}

async function fetchDevToByTag(tag: string): Promise<NewsCandidate[]> {
  const url = `https://dev.to/api/articles?tag=${encodeURIComponent(tag)}&top=3&per_page=6`;
  const articles = await fetchJson<DevToArticle[]>(url);
  if (!Array.isArray(articles)) return [];

  return articles
    .filter((a) => a.title && isValidHttpUrl(a.url))
    .map((a) => {
      const image = isValidHttpUrl(a.cover_image)
        ? a.cover_image
        : isValidHttpUrl(a.social_image)
          ? a.social_image
          : null;
      return {
        title: a.title!.trim(),
        summary: (a.description || a.title || '').trim(),
        url: normalizeUrl(a.url!),
        sourceName: 'Dev.to',
        coverImage: image,
        tags: Array.isArray(a.tag_list) ? a.tag_list.slice(0, 4) : [tag],
        publishedAt: a.published_at || null,
      };
    });
}

async function fetchRssFeed(feed: { name: string; url: string; tag: string }): Promise<NewsCandidate[]> {
  const xml = await fetchText(feed.url);
  if (!xml) return [];

  const items = xml.match(/<item\b[\s\S]*?<\/item>/gi) || xml.match(/<entry\b[\s\S]*?<\/entry>/gi) || [];
  const candidates: NewsCandidate[] = [];

  for (const item of items.slice(0, 6)) {
    const title = extractXmlTag(item, 'title');
    let link = extractXmlTag(item, 'link');
    if (!link) {
      const hrefMatch = item.match(/<link[^>]+href=["']([^"']+)["']/i);
      if (hrefMatch) link = hrefMatch[1];
    }
    if (!title || !isValidHttpUrl(link)) continue;

    const description = extractXmlTag(item, 'description') || extractXmlTag(item, 'summary') || title;
    const pubDate = extractXmlTag(item, 'pubDate') || extractXmlTag(item, 'published') || null;
    const coverImage = extractMediaImage(item);

    candidates.push({
      title,
      summary: description.slice(0, 500),
      url: normalizeUrl(link),
      sourceName: feed.name,
      coverImage,
      tags: [feed.tag],
      publishedAt: pubDate,
    });
  }

  return candidates;
}

interface HnItem {
  title?: string;
  url?: string;
  time?: number;
  score?: number;
}

async function fetchHackerNewsCandidates(): Promise<NewsCandidate[]> {
  const ids = await fetchJson<number[]>('https://hacker-news.firebaseio.com/v0/topstories.json');
  if (!Array.isArray(ids)) return [];

  const topIds = ids.slice(0, 12);
  const items = await Promise.all(
    topIds.map((id) => fetchJson<HnItem>(`https://hacker-news.firebaseio.com/v0/item/${id}.json`))
  );

  return items
    .filter((item): item is HnItem => Boolean(item && item.title && isValidHttpUrl(item.url)))
    .map((item) => ({
      title: item.title!.trim(),
      summary: `${item.title!.trim()} (Hacker News score: ${item.score ?? 0})`,
      url: normalizeUrl(item.url!),
      sourceName: 'Hacker News',
      coverImage: null,
      tags: ['tech', 'dev'],
      publishedAt: item.time ? new Date(item.time * 1000).toISOString() : null,
    }));
}

/**
 * Fetches fresh tech/dev/game news candidates from public feeds and filters out URLs already stored in DB.
 */
export async function fetchFreshNewsCandidates(
  topic: NewsTopic = 'all',
  maxCandidates = 12
): Promise<NewsCandidate[]> {
  const devToTags = DEVTO_TAGS_BY_TOPIC[topic] || DEVTO_TAGS_BY_TOPIC.all;
  const rssFeeds = RSS_FEEDS_BY_TOPIC[topic] || RSS_FEEDS_BY_TOPIC.all;

  const jobs: Array<Promise<NewsCandidate[]>> = [
    ...devToTags.map((tag) => fetchDevToByTag(tag)),
    ...rssFeeds.map((feed) => fetchRssFeed(feed)),
  ];

  if (topic === 'all' || topic === 'webdev' || topic === 'ai') {
    jobs.push(fetchHackerNewsCandidates());
  }

  const results = await Promise.all(jobs);
  const deduped = new Map<string, NewsCandidate>();

  for (const list of results) {
    for (const candidate of list) {
      if (!deduped.has(candidate.url)) {
        deduped.set(candidate.url, candidate);
      }
    }
  }

  const allCandidates = Array.from(deduped.values());
  if (allCandidates.length === 0) return [];

  const existingPosts = await prisma.post.findMany({
    where: { sourceUrl: { in: allCandidates.map((c) => c.url) } },
    select: { sourceUrl: true },
  });
  const existingUrls = new Set(existingPosts.map((p) => p.sourceUrl).filter(Boolean));

  return allCandidates.filter((c) => !existingUrls.has(c.url)).slice(0, maxCandidates);
}
