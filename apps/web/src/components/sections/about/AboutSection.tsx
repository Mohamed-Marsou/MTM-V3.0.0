import MoreLink from "@/components/ui/MoreLink";
import SectionHead from "@/components/ui/SectionHead";
import { pages } from "@/config/site";
import CapabilityConsole from "./CapabilityConsole";
import { aboutCopy } from "./copy";

export default function AboutSection() {
  return (
    <section id="about" className="block wrap">
      <div className="aboutHead reveal">
        <div>
          <p className="kicker">{aboutCopy.kicker}</p>
          <SectionHead.Title>{aboutCopy.title}</SectionHead.Title>
        </div>
        <p className="lead">{aboutCopy.lead}</p>
      </div>
      <CapabilityConsole className="reveal" />
      <MoreLink href={pages.about.href}>More about me</MoreLink>
    </section>
  );
}
