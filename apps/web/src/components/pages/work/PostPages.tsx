"use client";

import Link from "next/link";
import { useRef, useState, type CSSProperties } from "react";
import Icon from "@/components/ui/Icon";
import { postHref } from "@/config/site";
import { pageOf, type PostCard } from "@/lib/blog";
import { formatDate, moonPhase } from "@/lib/format";
import { motionOff } from "@/lib/motion";

function Meta({ post }: { post: PostCard }) {
  return (
    <span className="meta">
      <span>{post.category}</span>
      <time dateTime={post.date}>{formatDate(post.date)}</time>
      {post.sample && <span>Sample</span>}
    </span>
  );
}

/**
 * Every post, five at a time: the first across the whole width, four beneath it,
 * and page buttons. The moons fill as the pointer rests on a card.
 */
export default function PostPages({ posts }: { posts: PostCard[] }) {
  const [page, setPage] = useState(1);
  /** Cards rise with the scroll at first, and deal themselves in after a page turn. */
  const [turned, setTurned] = useState(false);
  const section = useRef<HTMLElement>(null);
  const { items, current, pages } = pageOf(posts, page);
  // No posts yet: no shelf either.
  if (posts.length === 0) return null;

  const turnTo = (next: number) => {
    if (next < 1 || next > pages || next === current) return;
    setPage(next);
    setTurned(true);
    // The new page starts at its top.
    const element = section.current;
    if (element && element.getBoundingClientRect().top < 0) {
      element.scrollIntoView({ block: "start", behavior: motionOff() ? "auto" : "smooth" });
    }
  };

  return (
    <section ref={section} className="block wrap wkShelf" aria-labelledby="shelf-title">
      <div className="head reveal">
        <div>
          <p className="kicker">Blog posts</p>
          <h2 className="disp h2" id="shelf-title">
            Lessons, <em>written down.</em>
          </h2>
        </div>
        <p className="lead">What building these taught me, a page at a time.</p>
      </div>

      <ol className="shelf">
        {items.map((post, index) => (
          <li
            key={post.slug}
            className={`${index === 0 ? "wide " : ""}${turned ? "turned" : "reveal"}`}
            style={{ "--i": index } as CSSProperties}
          >
            <Link className="shelfCard panel lit" href={postHref(post.slug)} data-cursor-kind="read">
              {index === 0 ? (
                <>
                  <span className="shelfText">
                    <Meta post={post} />
                    <h3 className="disp">{post.title}</h3>
                    <span className="shelfExcerpt">{post.excerpt}</span>
                    <span className="readOn">
                      {post.minutes} min read <span aria-hidden="true">→</span>
                    </span>
                  </span>
                  <span className="shelfSky" aria-hidden="true">
                    <i />
                    <span className={`phase ${moonPhase(post.minutes)}`}>
                      <i />
                    </span>
                  </span>
                </>
              ) : (
                <>
                  <span className={`phase ${moonPhase(post.minutes)}`} aria-hidden="true">
                    <i />
                  </span>
                  <Meta post={post} />
                  <h3 className="disp">{post.title}</h3>
                  <span className="readOn">
                    {post.minutes} min read <span aria-hidden="true">→</span>
                  </span>
                </>
              )}
            </Link>
          </li>
        ))}
      </ol>

      {pages > 1 && (
        <nav className="pager reveal" aria-label="Pages of blog posts">
          <button type="button" className="round" aria-label="Previous page" aria-disabled={current === 1} onClick={() => turnTo(current - 1)}>
            <Icon name="arrowLeft" />
          </button>
          <div className="seg">
            {Array.from({ length: pages }, (_, index) => index + 1).map((number) => (
              <button
                key={number}
                type="button"
                aria-label={`Page ${number}`}
                aria-current={number === current ? "page" : undefined}
                onClick={() => turnTo(number)}
              >
                {number}
              </button>
            ))}
          </div>
          <button type="button" className="round" aria-label="Next page" aria-disabled={current === pages} onClick={() => turnTo(current + 1)}>
            <Icon name="arrowRight" />
          </button>
        </nav>
      )}
      <p className="visually-hidden" aria-live="polite">
        Page {current} of {pages}
      </p>
    </section>
  );
}
