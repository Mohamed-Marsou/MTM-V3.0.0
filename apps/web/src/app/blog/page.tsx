import Link from "next/link";
import BlogLibrary from "@/components/pages/blog/BlogLibrary";
import { blogCopy } from "@/components/sections/blog/copy";
import CopyButton from "@/components/ui/CopyButton";
import Icon from "@/components/ui/Icon";
import JsonLd from "@/components/ui/JsonLd";
import Stars from "@/components/ui/Stars";
import { BASE } from "@/config/i18n";
import { FEED_PATH, pages, postHref } from "@/config/site";
import { toCard } from "@/lib/blog";
import { getPosts } from "@/lib/content/repository";
import { formatDate } from "@/lib/format";
import { breadcrumbs, pageMetadata } from "@/lib/seo";
import "@/styles/pages/blog.scss";

export const metadata = pageMetadata({
  title: pages.blog.label,
  description: "The MTM blog: short writing on design, motion and building, filed by month and topic. The fuller the moon, the longer the read.",
  path: pages.blog.href,
  image: "blog",
});

const MOONS = [5, 6, 7, 8, 9];

export default async function BlogPage() {
  const posts = (await getPosts()).map(toCard);
  const [cover] = posts;
  const years = [...new Set(posts.map((post) => post.date.slice(0, 4)))].sort();

  return (
    <main id="main">
      <JsonLd data={breadcrumbs([{ name: pages.blog.label, path: pages.blog.href }])} />

      <section className="alMast wrap">
        <Stars count={44} />
        <p className="alRule fade f1">
          <span>Volume 1</span>
          <span>Notes on design and code</span>
          {years.length > 0 && <span>{years.length > 1 ? `${years[0]} – ${years[years.length - 1]}` : years[0]}</span>}
        </p>
        <h1 className="disp fade">
          The <em>Blog.</em>
        </h1>
        <div className="alUnder fade f2">
          <p className="lead">{blogCopy.lead}</p>
          <ul className="alLegend" aria-label="Moon sizes by reading time">
            {MOONS.map((minutes, index) => (
              <li key={minutes}>
                <span className={`phase m${minutes}`} aria-hidden="true">
                  <i />
                </span>
                {minutes}
                {index === 0 || index === MOONS.length - 1 ? " min" : ""}
              </li>
            ))}
          </ul>
        </div>
      </section>

      {cover ? (
        <>
          <section className="wrap alFront enter" aria-label="Front page">
            <Link className="alCover lit" href={postHref(cover.slug)} data-cursor-kind="read">
              <span className="alOrb" aria-hidden="true">
                <i />
                <b />
              </span>
              <span className="meta">
                <b>Cover story</b>
                <span>{cover.category}</span>
                <time dateTime={cover.date}>{formatDate(cover.date)}</time>
                <span>{cover.minutes} min read</span>
                {cover.sample && <span>Sample</span>}
              </span>
              <h2 className="disp">{cover.title}</h2>
              <p>{cover.excerpt}</p>
              <span className="readOn">
                Read the post <span aria-hidden="true">→</span>
              </span>
            </Link>
            <nav className="alContents panel" aria-labelledby="contents-title">
              <h2 className="disp" id="contents-title">
                In this volume
              </h2>
              <ol>
                {posts.map((post) => (
                  <li key={post.slug}>
                    <Link href={postHref(post.slug)}>
                      <span className="t">{post.title}</span>
                      <span className="leader" aria-hidden="true" />
                      <small>{post.minutes} min</small>
                    </Link>
                  </li>
                ))}
              </ol>
            </nav>
          </section>

          <section className="block wrap alLibrary" aria-labelledby="library-title">
            <div className="head reveal">
              <div>
                <p className="kicker">Every post</p>
                <h2 className="disp h2" id="library-title">
                  Browse by <em>month.</em>
                </h2>
              </div>
              {posts.some((post) => post.sample) && <span className="noteTag">Sample posts</span>}
            </div>
            <BlogLibrary posts={posts} />
          </section>
        </>
      ) : (
        <p className="lead wrap pageBody">The first post is on its way.</p>
      )}

      <section className="block wrap" aria-labelledby="feed-title">
        <div className="alFeed panel reveal">
          <span className="alRipple" aria-hidden="true">
            <i />
            <i />
            <i />
            <Icon name="rss" size={34} strokeWidth={1.7} />
          </span>
          <div>
            <h2 className="disp" id="feed-title">
              New posts, <em>no noise.</em>
            </h2>
            <p>Add the feed to your reader and each new post arrives on its own.</p>
            <a className="more" href={`${BASE}${FEED_PATH}`}>
              Open the feed
            </a>
          </div>
          <CopyButton path={`${BASE}${FEED_PATH}`} label="Copy the feed link" icon="copy" className="btn" magnetic />
        </div>
      </section>
    </main>
  );
}
