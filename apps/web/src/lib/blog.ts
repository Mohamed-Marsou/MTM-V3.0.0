import type { Post } from "@mtm/shared";

export type Topic = Post["topic"] | "all";

export const TOPICS: { id: Topic; label: string }[] = [
  { id: "all", label: "All topics" },
  { id: "interface", label: "Interface" },
  { id: "process", label: "Process" },
  { id: "people", label: "People" },
];

/** What the browser needs to list a post, without its full text. */
export type PostCard = Omit<Post, "body">;

export const toCard = ({ slug, title, category, topic, date, minutes, excerpt, sample }: Post): PostCard => ({
  slug,
  title,
  category,
  topic,
  date,
  minutes,
  excerpt,
  sample,
});

/** A finished, real post: the only kind offered to search engines and the feed. */
export const isPublished = (post: Post) => !post.sample && Boolean(post.body?.length);

export interface Filter {
  topic: Topic;
  /** "all" or "2026-04". */
  month: string;
  query: string;
}

/** Posts that fit the topic and month and contain every search word. */
export function filterPosts<T extends PostCard>(posts: T[], { topic, month, query }: Filter): T[] {
  const words = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
  return posts.filter((post) => {
    const haystack = `${post.title} ${post.excerpt} ${post.category}`.toLowerCase();
    return (
      (topic === "all" || post.topic === topic) &&
      (month === "all" || post.date.startsWith(month)) &&
      words.every((word) => haystack.includes(word))
    );
  });
}

const monthName = new Intl.DateTimeFormat("en-US", { month: "short", timeZone: "UTC" });

/** Every month that has posts, oldest first, with how many. */
export function monthsOf(posts: PostCard[]): { key: string; label: string; year: string; count: number }[] {
  const counts = new Map<string, number>();
  for (const post of posts) {
    const key = post.date.slice(0, 7);
    counts.set(key, (counts.get(key) ?? 0) + 1);
  }
  return [...counts.entries()]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([key, count]) => ({ key, label: monthName.format(new Date(`${key}-01T00:00:00Z`)), year: key.slice(0, 4), count }));
}

/** Column widths out of twelve: rows of two, then three, and the last row full. */
export function gridSpans(count: number): number[] {
  const spans: number[] = [];
  for (let two = true; spans.length < count; two = !two) {
    const left = count - spans.length;
    const size = Math.min(left, left === 4 || two ? 2 : 3);
    for (let index = 0; index < size; index++) spans.push(12 / size);
  }
  return spans;
}

/** One wide card and four under it. */
export const POSTS_PER_PAGE = 5;

/** The items on one page. A page number outside the range is brought inside it. */
export function pageOf<T>(items: T[], page: number, size = POSTS_PER_PAGE): { items: T[]; current: number; pages: number } {
  const pages = Math.max(1, Math.ceil(items.length / size));
  const current = Math.min(pages, Math.max(1, Math.trunc(page) || 1));
  return { items: items.slice((current - 1) * size, current * size), current, pages };
}

/** A title with its last words set apart, to draw them in the brand gradient. */
export function splitTitle(title: string): { start: string; end: string } {
  const words = title.split(" ");
  const accent = words.length > 4 ? 3 : 1;
  return { start: words.slice(0, -accent).join(" "), end: words.slice(-accent).join(" ") };
}

/** The posts on either side of one, in time. The list is newest first. */
export function neighbours<T extends { slug: string }>(posts: T[], slug: string): { earlier: T | null; later: T | null } {
  const at = posts.findIndex((post) => post.slug === slug);
  if (at < 0) return { earlier: null, later: null };
  return { earlier: posts[at + 1] ?? null, later: posts[at - 1] ?? null };
}
