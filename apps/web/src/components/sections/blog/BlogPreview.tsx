import Link from "next/link";
import MoreLink from "@/components/ui/MoreLink";
import SectionHead from "@/components/ui/SectionHead";
import { pages, postHref } from "@/config/site";
import type { PostCard } from "@/lib/blog";
import { formatDate, moonPhase } from "@/lib/format";
import { blogCopy } from "./copy";

/** Home page: the newest post beside a rising moon, three more along an arc, and the way in. */
export default function BlogPreview({ posts }: { posts: PostCard[] }) {
  const [latest, ...rest] = posts;
  if (!latest) return null;

  return (
    <section id="blog" className="block wrap">
      <SectionHead kicker={blogCopy.kicker} title={blogCopy.title} lead={blogCopy.lead} />
      <Link className="cover1 reveal" href={postHref(latest.slug)} data-cursor-kind="read">
        <div className="txt">
          <div className="meta">
            <b>Latest</b>
            <span>{latest.category}</span>
            <time dateTime={latest.date}>{formatDate(latest.date)}</time>
            <span>{latest.minutes} min read</span>
            {latest.sample && <span>Sample</span>}
          </div>
          <h3 className="disp">{latest.title}</h3>
          <p>{latest.excerpt}</p>
          <span className="readOn">
            Read the post <span aria-hidden="true">→</span>
          </span>
        </div>
        <div className="bigMoon" aria-hidden="true">
          <span className="glowDisc" />
          <span className="shadeDisc" />
        </div>
      </Link>
      <div className="phases">
        <svg className="arc" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
          <path d="M4 26C22 80 34 80 38 66S60 20 72 42S92 56 100 30" />
        </svg>
        {rest.slice(0, 3).map((post, index) => (
          <Link key={post.slug} href={postHref(post.slug)} className={`phasePost lit reveal p${index + 1}`} data-cursor-kind="read">
            <span className={`phase ${moonPhase(post.minutes)}`} aria-hidden="true">
              <i />
            </span>
            <span className="meta">
              <span>{post.category}</span>
              <span>{post.minutes} min read</span>
              {post.sample && <span>Sample</span>}
            </span>
            <h3 className="disp">{post.title}</h3>
            <p>{post.excerpt}</p>
          </Link>
        ))}
      </div>
      <MoreLink href={pages.blog.href}>Open the blog</MoreLink>
    </section>
  );
}
