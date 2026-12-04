import Mtm from "@/components/ui/Mtm";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import ArticleBody from "@/components/pages/article/ArticleBody";
import ReadingGuide from "@/components/pages/article/ReadingGuide";
import CopyButton from "@/components/ui/CopyButton";
import EclipseMark from "@/components/ui/EclipseMark";
import Icon from "@/components/ui/Icon";
import JsonLd from "@/components/ui/JsonLd";
import Stars from "@/components/ui/Stars";
import { pages, postHref } from "@/config/site";
import { neighbours, splitTitle } from "@/lib/blog";
import { getPost, getPosts } from "@/lib/content/repository";
import { formatDate, moonPhase, shortDate } from "@/lib/format";
import { blogPosting, breadcrumbs, pageMetadata } from "@/lib/seo";
import "@/styles/pages/article.scss";

export const dynamicParams = false;

export async function generateStaticParams() {
  return (await getPosts()).map((post) => ({ slug: post.slug }));
}

export async function generateMetadata({ params }: PageProps<"/blog/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const post = await getPost(slug);
  if (!post) return {};
  return pageMetadata({
    title: post.title,
    description: post.excerpt,
    path: postHref(slug),
    image: "blog",
    // Samples and unfinished posts stay out of search engines.
    hidden: post.sample || !post.body,
    article: { published: post.date },
  });
}

export default async function PostPage({ params }: PageProps<"/blog/[slug]">) {
  const { slug } = await params;
  const posts = await getPosts();
  const post = posts.find((item) => item.slug === slug);
  if (!post) notFound();
  const { earlier, later } = neighbours(posts, slug);
  const title = splitTitle(post.title);
  const readable = posts.find((item) => item.body && item.slug !== slug);
  const path = postHref(slug);
  const sections = post.body?.flatMap((part) => (part.type === "section" ? [{ id: part.id, title: part.title }] : [])) ?? [];

  return (
    <main id="main">
      {!post.sample && post.body && <JsonLd data={blogPosting({ ...post, path })} />}
      <JsonLd
        data={breadcrumbs([
          { name: pages.blog.label, path: pages.blog.href },
          { name: post.title, path },
        ])}
      />
      <article>
        <header className="arHead wrap">
          <Stars count={26} />
          <Link className="backLink fade f1" href={pages.blog.href}>
            <Icon name="arrowLeft" size={18} />
            The blog
          </Link>
          <span className={`phase ${moonPhase(post.minutes)} fade f1`} aria-hidden="true">
            <i />
          </span>
          <p className="meta fade f1">
            <span>{post.category}</span>
            <time dateTime={post.date}>{formatDate(post.date)}</time>
            <span>{post.minutes} min read</span>
          </p>
          <h1 className="disp fade">
            {title.start} <em>{title.end}</em>
          </h1>
          <p className="lead fade f2">{post.excerpt}</p>
          {post.sample && <span className="noteTag fade f3">Sample post</span>}
        </header>

        {post.body ? (
          <div className="arBody wrap">
            <ReadingGuide sections={sections} />
            <div className="arText">
              <ArticleBody parts={post.body} />
              <div className="arAuthor panel">
                <EclipseMark className="arMark" />
                <div>
                  <b className="disp">Written by <Mtm /></b>
                  <span>Design and code, from Morocco.</span>
                </div>
                <div className="arAuthorBtns">
                  <Link className="btn ghost compact" href={pages.about.href}>
                    About me
                  </Link>
                  <CopyButton label="Copy link" icon="link" className="btn compact" />
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div className="arSoon wrap">
            <div className="panel">
              <h2 className="disp">
                Still being <em>written.</em>
              </h2>
              <p>The full text of this post is on its way.</p>
              <div className="actions">
                {readable && (
                  <Link className="btn" href={postHref(readable.slug)}>
                    Read “{readable.title}”
                  </Link>
                )}
                <Link className="btn ghost" href={pages.blog.href}>
                  All posts
                </Link>
              </div>
            </div>
          </div>
        )}

        {(earlier || later) && (
          <nav className="arMore wrap" aria-label="More posts">
            {earlier && (
              <Link className="panel lit reveal" href={postHref(earlier.slug)} data-cursor-kind="read">
                <span className={`phase ${moonPhase(earlier.minutes)}`} aria-hidden="true">
                  <i />
                </span>
                <span>
                  <small>Earlier · {shortDate(earlier.date)}</small>
                  <b className="disp">{earlier.title}</b>
                </span>
              </Link>
            )}
            {later && (
              <Link className="panel lit reveal next" href={postHref(later.slug)} data-cursor-kind="read">
                <span className={`phase ${moonPhase(later.minutes)}`} aria-hidden="true">
                  <i />
                </span>
                <span>
                  <small>Later · {shortDate(later.date)}</small>
                  <b className="disp">{later.title}</b>
                </span>
              </Link>
            )}
          </nav>
        )}
      </article>
    </main>
  );
}
