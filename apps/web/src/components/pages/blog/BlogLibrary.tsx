"use client";

import Link from "next/link";
import { useState, type CSSProperties } from "react";
import Icon from "@/components/ui/Icon";
import { postHref } from "@/config/site";
import { filterPosts, gridSpans, monthsOf, TOPICS, type PostCard, type Topic } from "@/lib/blog";
import { formatDate, moonPhase } from "@/lib/format";
import { skyPoints } from "@/lib/sky";

/** Every post: month buttons, topics, search, magazine pages and a night-sky view. */
export default function BlogLibrary({ posts }: { posts: PostCard[] }) {
  const [month, setMonth] = useState("all");
  const [topic, setTopic] = useState<Topic>("all");
  const [query, setQuery] = useState("");
  const [view, setView] = useState<"pages" | "sky">("pages");
  const [picked, setPicked] = useState(posts[0]?.slug);

  const months = monthsOf(posts);
  const found = filterPosts(posts, { month, topic, query });
  const spans = gridSpans(found.length);
  const points = skyPoints(posts.length);
  const current = found.find((post) => post.slug === picked) ?? found[0];

  const showAll = () => {
    setMonth("all");
    setTopic("all");
    setQuery("");
  };

  return (
    <div className="alWrap" data-view={view}>
      <div className="alMonths reveal" role="group" aria-label="Filter by month">
        <button type="button" className="alMonth" aria-pressed={month === "all"} onClick={() => setMonth("all")}>
          <b className="disp">All</b>
          <span>{posts.length} posts</span>
        </button>
        {months.map((item) => (
          <button
            key={item.key}
            type="button"
            className="alMonth"
            aria-pressed={month === item.key}
            aria-label={`${item.label} ${item.year}, ${item.count} ${item.count === 1 ? "post" : "posts"}`}
            onClick={() => setMonth(item.key)}
          >
            <b className="disp">{item.label}</b>
            <span aria-hidden="true">
              {Array.from({ length: Math.min(item.count, 5) }, (_, index) => (
                <i key={index} />
              ))}
            </span>
          </button>
        ))}
      </div>

      <div className="alTools">
        <div className="seg" role="group" aria-label="Filter by topic">
          {TOPICS.map((item) => (
            <button key={item.id} type="button" aria-pressed={topic === item.id} onClick={() => setTopic(item.id)}>
              {item.label}
            </button>
          ))}
        </div>
        <label className="search">
          <Icon name="search" size={18} />
          <input type="search" placeholder="Search posts" aria-label="Search posts" value={query} onChange={(event) => setQuery(event.target.value)} />
        </label>
        <div className="seg alViews" role="group" aria-label="View">
          <button type="button" aria-pressed={view === "pages"} onClick={() => setView("pages")}>
            Pages
          </button>
          <button type="button" aria-pressed={view === "sky"} onClick={() => setView("sky")}>
            Night sky
          </button>
        </div>
      </div>
      <p className="resultCount" aria-live="polite">
        {found.length} of {posts.length} posts
      </p>

      {found.length > 0 && (
        <>
          <ul className="alGrid">
            {found.map((post, index) => (
              <li key={post.slug} style={{ "--span": spans[index] } as CSSProperties} data-span={spans[index]}>
                <Link className="alNote lit" href={postHref(post.slug)} data-cursor-kind="read">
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
                  <time dateTime={post.date}>{formatDate(post.date)}</time>
                </Link>
              </li>
            ))}
          </ul>

          <div className="alSky">
            <div className="sky">
              <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
                <polyline points={points.map((point) => `${point.x},${point.y}`).join(" ")} />
              </svg>
              {posts.map((post, index) => {
                const shown = found.includes(post);
                return (
                  <button
                    key={post.slug}
                    type="button"
                    className={shown ? "star" : "star off"}
                    style={{ left: `${points[index].x}%`, top: `${points[index].y}%`, "--d": `-${((index % 5) * 0.6).toFixed(1)}s` } as CSSProperties}
                    aria-label={post.title}
                    aria-pressed={current?.slug === post.slug}
                    disabled={!shown}
                    onClick={() => setPicked(post.slug)}
                    onPointerEnter={(event) => {
                      if (event.pointerType === "mouse" && shown) setPicked(post.slug);
                    }}
                  >
                    <i />
                  </button>
                );
              })}
            </div>
            {current && (
              <div className="reading lit">
                <span className={`phase ${moonPhase(current.minutes)}`} aria-hidden="true">
                  <i />
                </span>
                <div aria-live="polite">
                  <div className="meta">
                    <span>{current.category}</span>
                    <span>{formatDate(current.date)}</span>
                    <span>{current.minutes} min read</span>
                  </div>
                  <h3 className="disp">{current.title}</h3>
                  <p>{current.excerpt}</p>
                  <Link className="btn ghost compact" href={postHref(current.slug)}>
                    Read the post
                  </Link>
                </div>
              </div>
            )}
          </div>
        </>
      )}

      {found.length === 0 && (
        <div className="empty">
          <p className="disp">Nothing in this part of the sky.</p>
          <button type="button" className="btn ghost" onClick={showAll}>
            Show all posts
          </button>
        </div>
      )}
    </div>
  );
}
