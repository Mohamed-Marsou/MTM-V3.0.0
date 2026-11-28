/** The blog as an RSS feed, for feed readers. */
export interface FeedItem {
  title: string;
  description: string;
  url: string;
  /** ISO date. */
  date: string;
  category: string;
}

export interface Feed {
  title: string;
  description: string;
  url: string;
  self: string;
  items: FeedItem[];
}

const ENTITIES: Record<string, string> = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&apos;" };

export const escapeXml = (value: string) => value.replace(/[&<>"']/g, (character) => ENTITIES[character]);

const rfc822 = (iso: string) => new Date(`${iso}T00:00:00Z`).toUTCString();

export function rssFeed({ title, description, url, self, items }: Feed): string {
  const entries = items
    .map(
      (item) => `    <item>
      <title>${escapeXml(item.title)}</title>
      <link>${escapeXml(item.url)}</link>
      <guid isPermaLink="true">${escapeXml(item.url)}</guid>
      <pubDate>${rfc822(item.date)}</pubDate>
      <category>${escapeXml(item.category)}</category>
      <description>${escapeXml(item.description)}</description>
    </item>`,
    )
    .join("\n");
  return `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>${escapeXml(title)}</title>
    <link>${escapeXml(url)}</link>
    <atom:link href="${escapeXml(self)}" rel="self" type="application/rss+xml"/>
    <description>${escapeXml(description)}</description>
    <language>en</language>${items.length ? `\n    <lastBuildDate>${rfc822(items[0].date)}</lastBuildDate>` : ""}
${entries}
  </channel>
</rss>
`;
}
