import { FEED_PATH, pages, postHref, site } from "@/config/site";
import { isPublished } from "@/lib/blog";
import { getPosts } from "@/lib/content/repository";
import { rssFeed } from "@/lib/feed";

export const dynamic = "force-static";

/** Written as a file when the site is built. Sample posts are left out. */
export async function GET() {
  const posts = (await getPosts()).filter(isPublished);
  const xml = rssFeed({
    title: `${site.name} blog`,
    description: "Short writing on design, motion and building.",
    url: `${site.url}${pages.blog.href}`,
    self: `${site.url}${FEED_PATH}`,
    items: posts.map((post) => ({
      title: post.title,
      description: post.excerpt,
      url: `${site.url}${postHref(post.slug)}`,
      date: post.date,
      category: post.category,
    })),
  });
  return new Response(xml, { headers: { "Content-Type": "application/rss+xml; charset=utf-8" } });
}
