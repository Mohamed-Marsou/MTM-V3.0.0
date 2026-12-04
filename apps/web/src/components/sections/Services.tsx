import Link from "next/link";
import Icon from "@/components/ui/Icon";
import MoreLink from "@/components/ui/MoreLink";
import SectionHead from "@/components/ui/SectionHead";
import { pages } from "@/config/site";
import { buildCopy, projectTypes } from "@/content/build";

/** The home page's list of the kinds of project. */
export default function Services() {
  return (
    <section id="services" className="block wrap">
      <SectionHead
        kicker="What I build"
        title={
          <>
            {buildCopy.title.text} <em>{buildCopy.title.accent}</em>
          </>
        }
        lead={buildCopy.lead}
      />
      <div className="rows">
        {projectTypes.map((type) => (
          <Link key={type.name} className="svc reveal" href={pages.services.href}>
            <h3 className="disp">{type.name}</h3>
            <p>{type.text}</p>
            <span className="arrow" aria-hidden="true">
              <Icon name="arrowOut" strokeWidth={1.6} />
            </span>
          </Link>
        ))}
      </div>
      <MoreLink href={pages.services.href}>More on how I work</MoreLink>
    </section>
  );
}
