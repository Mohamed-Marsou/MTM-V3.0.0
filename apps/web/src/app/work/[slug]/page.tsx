import type { CaseStudy } from "@mtm/shared";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { ComponentType } from "react";
import DeskDemo from "@/components/pages/case-study/DeskDemo";
import LimitDemo from "@/components/pages/case-study/LimitDemo";
import PhotoDemo from "@/components/pages/case-study/PhotoDemo";
import SeatDemo from "@/components/pages/case-study/SeatDemo";
import TheoCover from "@/components/pages/case-study/TheoCover";
import Cover from "@/components/sections/work/covers";
import Icon from "@/components/ui/Icon";
import Photo from "@/components/ui/Photo";
import JsonLd from "@/components/ui/JsonLd";
import Stars from "@/components/ui/Stars";
import { caseStudyHref, pages } from "@/config/site";
import { getCaseStudies, getCaseStudy, getProjects } from "@/lib/content/repository";
import { breadcrumbs, creativeWork, pageMetadata } from "@/lib/seo";
import "@/styles/pages/case-study.scss";
import "@/styles/pages/case-study-skins.scss";
import { skinFonts } from "./fonts";

type Demo = NonNullable<CaseStudy["log"]["entries"][number]["demo"]>;

const DEMOS: Record<Demo, ComponentType> = { seats: SeatDemo, limit: LimitDemo, photo: PhotoDemo, desk: DeskDemo };
/** Case studies with their own drawn cover; others show the project's preview. */
const COVERS: Record<string, ComponentType> = { "theo-hartley-bus-tours": TheoCover };

export const dynamicParams = false;

export async function generateStaticParams() {
  return (await getCaseStudies()).map((study) => ({ slug: study.slug }));
}

export async function generateMetadata({ params }: PageProps<"/work/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const study = await getCaseStudy(slug);
  if (!study) return {};
  return pageMetadata({
    title: `${study.title.text} ${study.title.accent.replace(/\.$/, "")} case study`,
    description: study.lead,
    path: caseStudyHref(slug),
    image: "case-study",
  });
}

export default async function CaseStudyPage({ params }: PageProps<"/work/[slug]">) {
  const { slug } = await params;
  const [study, projects] = await Promise.all([getCaseStudy(slug), getProjects()]);
  const project = projects.find((item) => item.slug === slug);
  if (!study || !project) notFound();
  const next = projects.find((item) => item.slug === study.next.project);
  const CoverArt = COVERS[slug];
  const path = caseStudyHref(slug);
  const visit = project.url && new URL(project.url).host;

  return (
    <main id="main" className={`csPage skin-${study.skin} ${skinFonts[study.skin]}`}>
      <JsonLd data={creativeWork({ name: project.title, description: study.lead, path, keywords: study.tags })} />
      <JsonLd
        data={breadcrumbs([
          { name: pages.work.label, path: pages.work.href },
          { name: project.title, path },
        ])}
      />

      <section className="pageHero csHero wrap">
        <Stars count={36} />
        <div className="intro">
          <Link className="backLink fade f1" href={pages.work.href}>
            <Icon name="arrowLeft" size={18} />
            All work
          </Link>
          <p className="kicker fade f1">{study.words.kicker}</p>
          <h1 className="disp pageTitle fade">
            {study.title.text} <em>{study.title.accent}</em>
          </h1>
          <p className="lead fade f2">{study.lead}</p>
          <div className="tags fade f3">
            {study.tags.map((tag) => (
              <span key={tag}>{tag}</span>
            ))}
          </div>
          {project.url && (
            <a className="btn csVisit fade f3" href={project.url} target="_blank" rel="noopener noreferrer">
              Visit {visit} <span aria-hidden="true">↗</span>
              <span className="visually-hidden"> (opens in a new tab)</span>
            </a>
          )}
        </div>
        <dl className="csMeta panel fade f2">
          {study.facts.map((fact) => (
            <div key={fact.label}>
              <dt>{fact.label}</dt>
              <dd>{fact.value}</dd>
            </div>
          ))}
        </dl>
      </section>

      <figure className="wrap csCoverWrap enter">
        {study.cover ? (
          <div className="csShotFrame">
            <div className="csShotBar" aria-hidden="true">
              <i />
              <i />
              <i />
              <span>{visit}</span>
            </div>
            <Photo picture={study.cover} sizes="(max-width: 1240px) 100vw, 1160px" eager />
          </div>
        ) : CoverArt ? (
          <CoverArt />
        ) : (
          <Cover kind={project.cover} />
        )}
        <figcaption>
          <span className="noteTag">{study.coverCaption}</span>
        </figcaption>
      </figure>

      <section className="block wrap csBrief" aria-labelledby="brief-title">
        <div className="reveal">
          <p className="kicker">{study.words.brief}</p>
          <h2 className="disp h2" id="brief-title">
            {study.brief.title.text} <em>{study.brief.title.accent}</em>
          </h2>
        </div>
        <div className="csBriefText reveal">
          <p>{study.brief.text}</p>
          <div className="checks tPeri">
            {study.brief.checks.map((check) => (
              <span key={check}>{check}</span>
            ))}
          </div>
        </div>
      </section>

      <section className="block wrap" aria-labelledby="log-title">
        <div className="head reveal">
          <div>
            <p className="kicker">{study.words.log}</p>
            <h2 className="disp h2" id="log-title">
              {study.log.title.text} <em>{study.log.title.accent}</em>
            </h2>
          </div>
          <p className="lead">{study.log.lead}</p>
        </div>
        <ol className="csLogbook">
          {study.log.entries.map((entry, index) => {
            const DemoArt = entry.demo ? DEMOS[entry.demo] : null;
            return (
              <li key={entry.title} className={`csEntry reveal${index % 2 ? " flip" : ""}${DemoArt || entry.image ? "" : " plain"}`}>
                <div className="csEntryText">
                  <span className="csNo" aria-hidden="true">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <h3 className="disp">{entry.title}</h3>
                  <p>{entry.text}</p>
                </div>
                {DemoArt ? (
                  <DemoArt />
                ) : (
                  entry.image && (
                    <div className="csPicture">
                      <Photo picture={entry.image} sizes="(max-width: 960px) 100vw, 660px" />
                    </div>
                  )
                )}
              </li>
            );
          })}
        </ol>
      </section>

      <section className="block wrap" aria-labelledby="proof-title">
        <div className="head reveal">
          <div>
            <p className="kicker">{study.words.proof}</p>
            <h2 className="disp h2" id="proof-title">
              {study.proof.title.text} <em>{study.proof.title.accent}</em>
            </h2>
          </div>
          <p className="lead">{study.proof.lead}</p>
        </div>
        <div className="csProof">
          {study.proof.numbers.map((number) => (
            <article key={number.value} className="panel csBig reveal">
              <b className="disp">
                <em>{number.value}</em>
              </b>
              <span>{number.text}</span>
            </article>
          ))}
          {study.proof.points.map((point) => (
            <article key={point.title} className={`panel csSmall reveal ${point.tone}`}>
              <span className="capIcon">
                <Icon name={point.icon} size={24} strokeWidth={1.7} />
              </span>
              <h3 className="disp">{point.title}</h3>
              <p>{point.text}</p>
            </article>
          ))}
        </div>
      </section>

      {study.screens.items.length > 0 && (
        <section className="block csScreensBlock" aria-labelledby="screens-title">
          <div className="wrap head reveal">
            <div>
              <p className="kicker">{study.words.screens}</p>
              <h2 className="disp h2" id="screens-title">
                {study.screens.title.text} <em>{study.screens.title.accent}</em>
              </h2>
            </div>
            <span className="noteTag">{study.screens.caption}</span>
          </div>
          <ul className="csScreens csPhotos" tabIndex={0} aria-label="Screens, scroll sideways">
            {study.screens.items.map((screen) => (
              <li key={screen.label}>
                <Photo picture={screen.image} sizes="(max-width: 600px) 80vw, 560px" />
                <span>{screen.label}</span>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section className="block wrap" aria-labelledby="standing-title">
        <div className="csNextWork panel reveal">
          <div>
            <p className="kicker">{study.words.standing}</p>
            <h2 className="disp" id="standing-title">
              {study.standing.title}
            </h2>
            <p>{study.standing.note}</p>
          </div>
          <ul>
            {study.standing.items.map((item) => (
              <li key={item.label}>
                <span className={item.done ? "csTick done" : "csTick"} aria-hidden="true" />
                <span>
                  {item.label}
                  <span className="visually-hidden">{item.done ? " (done)" : " (still to do)"}</span>
                </span>
              </li>
            ))}
          </ul>
        </div>
        {next && (
          <Link className="csNext reveal" href={caseStudyHref(next.slug)} data-cursor-kind="view">
            <span>
              <small>{study.words.next}</small>
              <b className="disp">{study.next.title}</b>
            </span>
            <span className="csNextArrow" aria-hidden="true">
              <Icon name="arrowRight" size={28} strokeWidth={1.5} />
            </span>
          </Link>
        )}
      </section>
    </main>
  );
}
