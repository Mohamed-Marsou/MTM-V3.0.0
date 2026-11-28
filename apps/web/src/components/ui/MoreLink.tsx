import Link from "next/link";

/** The button under a home page section that opens its own page. */
export default function MoreLink({ href, children }: { href: string; children: string }) {
  return (
    <div className="moreRow reveal">
      <Link className="btn ghost" href={href} data-magnetic>
        {children} <span aria-hidden="true">→</span>
      </Link>
    </div>
  );
}
