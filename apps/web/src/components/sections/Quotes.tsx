import type { Project, Quote } from "@mtm/shared";
import SectionHead from "@/components/ui/SectionHead";

/** Each card's colour and moon, in turn. */
const LOOKS = [
  { tone: "tEmber", moon: "m5" },
  { tone: "tPeri", moon: "m7" },
  { tone: "tMint", moon: "m9" },
];

interface QuotesProps {
  quotes: Quote[];
  projects: Project[];
}

/** What people say about the projects. Hover a card and its moon fills. */
export default function Quotes({ quotes, projects }: QuotesProps) {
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
        lead="Sample words for the live demos, until real visitors share theirs."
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
                  <p className="disp" lang={quote.lang} dir={quote.lang === "ar" ? "rtl" : "ltr"}>
                    {quote.text}
                  </p>
                </blockquote>
                <figcaption>
                  <span className={`phase ${moon}`} aria-hidden="true">
                    <i />
                  </span>
                  <span>
                    <b>{quote.name}</b>
                    {quote.role && <small>{quote.role}</small>}
                  </span>
                </figcaption>
              </figure>
              <div className="quoteFoot">
                {project?.url && (
                  <a className="more" href={project.url} target="_blank" rel="noopener noreferrer">
                    Visit {project.shortTitle} <span aria-hidden="true">↗</span>
                    <span className="visually-hidden"> (opens in a new tab)</span>
                  </a>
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
