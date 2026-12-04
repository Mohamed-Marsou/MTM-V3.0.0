import NextPlanet from "@/components/pages/work/NextPlanet";
import SwipeIntro from "@/components/pages/work/SwipeIntro";
import ProjectFiles from "@/components/pages/work/ProjectFiles";
import PostPages from "@/components/pages/work/PostPages";
import WorkExplorer from "@/components/pages/work/WorkExplorer";
import WorkNotes from "@/components/pages/work/WorkNotes";
import Icon from "@/components/ui/Icon";
import JsonLd from "@/components/ui/JsonLd";
import Stars from "@/components/ui/Stars";
import { pages } from "@/config/site";
import type { IconName } from "@/content/icons";
import { toCard } from "@/lib/blog";
import { getCaseStudies, getPosts, getProjects } from "@/lib/content/repository";
import { countWord } from "@/lib/format";
import { breadcrumbs, pageMetadata } from "@/lib/seo";
import "@/styles/pages/work.scss";

export const metadata = pageMetadata({
  title: pages.work.label,
  description: "Selected work by MTM: an agency website, a beauty store redesign, a bus tour booking system, a café ordering system and a habit app.",
  path: pages.work.href,
  image: "work",
});

const ALWAYS: { icon: IconName; tone: string; title: string; text: string }[] = [
  { icon: "seo", tone: "tEmber", title: "Search ready", text: "Titles, sitemap and structured data." },
  { icon: "mobile", tone: "tPeri", title: "Phone first", text: "Designed for thumbs, then larger screens." },
  { icon: "secure", tone: "tRose", title: "Secure basics", text: "Checked input, safe sign-in and private files." },
  { icon: "check", tone: "tMint", title: "Tested", text: "Automated tests for what must not break." },
];

export default async function WorkPage() {
  const [projects, studies, posts] = await Promise.all([getProjects(), getCaseStudies(), getPosts()]);

  return (
    <main id="main">
      <JsonLd data={breadcrumbs([{ name: pages.work.label, path: pages.work.href }])} />

      <section className="workHero wrap" aria-label="Projects">
        <div className="pageHero">
          <Stars count={40} />
          <div className="intro">
            <p className="kicker fade f1">Selected work</p>
            <h1 className="disp pageTitle fade">
              Made to <em>be used.</em>
            </h1>
            <p className="lead fade f2">
              {countWord(projects.length)} projects, each with its own character.<span className="wideOnly"> Pick a planet, or read them as a list.</span>
            </p>
          </div>
        </div>
        <WorkExplorer projects={projects} studies={studies.map((study) => study.slug)} />
        <SwipeIntro studies={studies} />
      </section>

      <ProjectFiles projects={projects} studies={studies} />

      <section className="block wrap" aria-labelledby="every-title">
        <div className="head reveal">
          <div>
            <p className="kicker">In every build</p>
            <h2 className="disp h2" id="every-title">
              The parts you <em>don&apos;t see.</em>
            </h2>
          </div>
        </div>
        <ul className="every">
          {ALWAYS.map((item) => (
            <li key={item.title} className={`panel reveal ${item.tone}`}>
              <span className="capIcon">
                <Icon name={item.icon} size={24} strokeWidth={1.7} />
              </span>
              <h3 className="disp">{item.title}</h3>
              <p>{item.text}</p>
            </li>
          ))}
        </ul>
      </section>

      <PostPages posts={posts.map(toCard)} />
      <WorkNotes posts={posts.map(toCard)} />
      <NextPlanet />
    </main>
  );
}
