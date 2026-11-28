import type { Project, Quote } from "@mtm/shared";
import Link from "next/link";
import SectionHead from "@/components/ui/SectionHead";
import { caseStudyHref, pages } from "@/config/site";
import { projectAnchor } from "@/lib/anchors";

/** Each card's colour and moon, in turn. */
const LOOKS = [
  { tone: "tEmber", moon: "m5" },
  { tone: "tPeri", moon: "m7" },
  { tone: "tMint", moon: "m9" },
];

interface QuotesProps {
  quotes: Quote[];
  projects: Project[];
  /** Projects that have a case study page. */
  studies: string[];
}

/** What people say about the projects. Hover a card and its moon fills. */
export default function Quotes({ quotes, projects, studies }: QuotesProps) {
  if (quotes.length === 0) return null;
  return (
    <section id="quotes" className="block wrap">
      <SectionHead
        kicker="Kind words"
        title={
          <>
            In their <em>words.</em>
          </>
        }
        lead="What the work was like, from the people it was made for."
      />
      <ul className="quotes">
        {quotes.map((quote, index) => {
          const project = projects.find((item) => item.slug === quote.project);
          const { tone, moon } = LOOKS[index % LOOKS.length];
          return (
            <li key={quote.id} className={`quote panel lit reveal ${tone}`}>
              <figure>
                <span className="quoteMark disp" aria-hidden="true">
                  &ldquo;
                </span>
                <blockquote>
                  <p className="disp">{quote.text}</p>
                </blockquote>
                <figcaption>
                  <span className={`phase ${moon}`} aria-hidden="true">
                    <i />
                  </span>
                  <span>
                    <b>{quote.name}</b>
                    <small>{quote.role}</small>
                  </span>
                </figcaption>
              </figure>
              <div className="quoteFoot">
                {project && (
                  <Link
                    className="more"
                    href={studies.includes(project.slug) ? caseStudyHref(project.slug) : `${pages.work.href}#${projectAnchor(project.slug)}`}
                  >
                    About {project.shortTitle} <span aria-hidden="true">→</span>
                  </Link>
                )}
                {quote.sample && <span className="noteTag">Sample quote</span>}
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
