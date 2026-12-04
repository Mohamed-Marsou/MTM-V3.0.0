import Link from "next/link";
import { DayDial, DayStatus } from "@/components/pages/about/MoroccoDay";
import BuildGrid from "@/components/sections/BuildGrid";
import Portrait from "@/components/pages/about/Portrait";
import Icon from "@/components/ui/Icon";
import JsonLd from "@/components/ui/JsonLd";
import Stars from "@/components/ui/Stars";
import { pages, site } from "@/config/site";
import { habit, phases, skills } from "@/content/about";
import { buildCopy } from "@/content/build";
import { breadcrumbs, pageMetadata, profilePage } from "@/lib/seo";
import "@/styles/pages/about.scss";
import "@/styles/pages/services.scss";

const DESCRIPTION = "Meet Mohamed Taoufik Marsou, a software engineer who loves building beautiful things that do a real job.";

export const metadata = pageMetadata({ title: pages.about.label, description: DESCRIPTION, path: pages.about.href, image: "about" });

/** Days kept glow, days missed rest. A fixed pattern, so every build matches. */
const HABIT_DAYS = Array.from({ length: 72 }, (_, index) => Math.abs(Math.sin(index * 7.31)) > 0.22);

export default function AboutPage() {
  return (
    <main id="main">
      <JsonLd data={profilePage(DESCRIPTION)} />
      <JsonLd data={breadcrumbs([{ name: pages.about.label, path: pages.about.href }])} />

      <section className="pageHero portraitHero wrap">
        <Stars count={50} />
        <div className="intro">
          <p className="kicker fade f1">About me</p>
          <h1 className="disp pageTitle fade">
            I write code that makes <em>beautiful things useful.</em>
          </h1>
          <p className="lead fade f2">
            I&apos;m {site.fullName}, a software engineer. I love building things that look good and do a real job for the people
            using them.
          </p>
          <div className="actions fade f3">
            <Link className="btn lively" href={pages.contact.href} data-magnetic>
              Say hello
              <Icon name="arrowRight" size={18} strokeWidth={2} />
            </Link>
            <Link className="btn ghost" href={pages.work.href} data-magnetic>
              See the work
            </Link>
          </div>
        </div>
        <Portrait />
        <ul className="visually-hidden">
          {skills.map((skill) => (
            <li key={skill.id}>
              {skill.label}: {skill.text}
            </li>
          ))}
        </ul>
      </section>

      <section className="block wrap" aria-labelledby="phases-title">
        <div className="head reveal">
          <div>
            <p className="kicker">How I work</p>
            <h2 className="disp h2" id="phases-title">
              Four phases, <em>every time.</em>
            </h2>
          </div>
          <p className="lead">The same steady cycle, from the first idea to a site that is looked after.</p>
        </div>
        <ol className="phasesRow">
          {phases.map((phase) => (
            <li key={phase.name} className="phaseCard panel lit reveal">
              <span className={`phase ${phase.moon}`} aria-hidden="true">
                <i />
              </span>
              <small>{phase.name}</small>
              <h3 className="disp">{phase.title}</h3>
              <p>{phase.text}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="block wrap" aria-labelledby="toolbox-title">
        <div className="head reveal">
          <div>
            <p className="kicker">What I build</p>
            <h2 className="disp h2" id="toolbox-title">
              {buildCopy.title.text} <em>{buildCopy.title.accent}</em>
            </h2>
          </div>
          <p className="lead">{buildCopy.lead}</p>
        </div>
        <BuildGrid />
      </section>

      <section className="block wrap" aria-labelledby="where-title">
        <div className="where panel reveal">
          <div className="whereText">
            <p className="kicker">Where I am</p>
            <h2 className="disp h2" id="where-title">
              Based in <em>{site.city},</em> {site.country}.
            </h2>
            <p className="lead">The dial shows my day. Write whenever you like; I&apos;ll read it when the sun is up here.</p>
            <DayStatus />
          </div>
          <DayDial />
        </div>
      </section>

      <section className="block wrap" aria-labelledby="desk-title">
        <div className="desk panel reveal">
          <div className="deskText">
            <p className="kicker">On my desk</p>
            <h2 className="disp" id="desk-title">
              {habit.title}
            </h2>
            <p>{habit.text}</p>
            <span className="noteTag">{habit.status}</span>
          </div>
          <div className="deskDots" aria-hidden="true">
            {HABIT_DAYS.map((kept, index) =>
              kept ? <i key={index} className="on" style={{ animationDelay: `-${((index % 9) * 0.4).toFixed(1)}s` }} /> : <i key={index} />,
            )}
          </div>
        </div>
      </section>
    </main>
  );
}
