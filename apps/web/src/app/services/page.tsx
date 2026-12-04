import Link from "next/link";
import BuildGrid from "@/components/sections/BuildGrid";
import Process from "@/components/sections/Process";
import Icon from "@/components/ui/Icon";
import JsonLd from "@/components/ui/JsonLd";
import Stars from "@/components/ui/Stars";
import { pages } from "@/config/site";
import { buildCopy } from "@/content/build";
import { breadcrumbs, pageMetadata } from "@/lib/seo";
import "@/styles/pages/home.scss";
import "@/styles/pages/services.scss";

export const metadata = pageMetadata({
  title: pages.services.label,
  description: "The kinds of project I build: websites, mobile and desktop apps, dashboards, online stores, automations and SEO improvements.",
  path: pages.services.href,
  image: "services",
});

export default function BuildPage() {
  return (
    <main id="main">
      <JsonLd data={breadcrumbs([{ name: pages.services.label, path: pages.services.href }])} />

      <section className="pageHero wrap">
        <Stars count={36} />
        <div className="intro">
          <p className="kicker fade f1">What I build</p>
          <h1 className="disp pageTitle fade">
            {buildCopy.title.text} <em>{buildCopy.title.accent}</em>
          </h1>
          <p className="lead fade f2">{buildCopy.lead}</p>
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
      </section>

      <section className="block wrap" aria-labelledby="kinds-title">
        <h2 className="visually-hidden" id="kinds-title">
          Kinds of project
        </h2>
        <BuildGrid />
      </section>

      <Process />
    </main>
  );
}
