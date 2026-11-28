import Link from "next/link";
import Icon from "@/components/ui/Icon";
import { pages, postHref } from "@/config/site";
import type { PostCard } from "@/lib/blog";
import { formatDate, moonPhase } from "@/lib/format";

/**
 * The three newest posts, dealt out like a hand of cards. A turning stamp in the
 * top left corner leads to all of them.
 */
export default function WorkNotes({ posts }: { posts: PostCard[] }) {
  return (
    <section className="block wrap wkNotes" aria-labelledby="notes-title">
      <div className="wkNotesHead reveal">
        <Link className="wkAll" href={pages.blog.href} aria-label="Read all the blog posts" data-magnetic>
          <svg viewBox="0 0 120 120" aria-hidden="true">
            <defs>
              <path id="wkAllRing" d="M60 60m-46 0a46 46 0 1 1 92 0a46 46 0 1 1-92 0" />
            </defs>
            <text>
              <textPath href="#wkAllRing" textLength="286">
                READ ALL · THE BLOG ·
              </textPath>
            </text>
          </svg>
          <Icon name="arrowOut" size={26} strokeWidth={1.7} />
        </Link>
        <div>
          <p className="kicker">From the blog</p>
          <h2 className="disp h2" id="notes-title">
            Fresh off <em>the desk.</em>
          </h2>
        </div>
      </div>

      <ol className="wkDeck">
        {posts.slice(0, 3).map((post) => (
          <li key={post.slug} className="reveal">
            <Link className="wkCard" href={postHref(post.slug)} data-cursor-kind="read">
              <span className="wkSky" aria-hidden="true">
                <span className={`phase ${moonPhase(post.minutes)}`}>
                  <i />
                </span>
              </span>
              <span className="wkMeta">
                <span>{post.category}</span>
                <time dateTime={post.date}>{formatDate(post.date)}</time>
                {post.sample && <span>Sample</span>}
              </span>
              <h3 className="disp">{post.title}</h3>
              <span className="wkRead">
                {post.minutes} min read <span aria-hidden="true">→</span>
              </span>
            </Link>
          </li>
        ))}
      </ol>
    </section>
  );
}
