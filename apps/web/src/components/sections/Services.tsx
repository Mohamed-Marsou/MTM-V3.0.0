import type { Service } from "@mtm/shared";
import Link from "next/link";
import Icon from "@/components/ui/Icon";
import MoreLink from "@/components/ui/MoreLink";
import SectionHead from "@/components/ui/SectionHead";
import { pages } from "@/config/site";
import { serviceAnchor } from "@/lib/anchors";

/** The home page's list of services, each linking to its part of the services page. */
export default function Services({ services }: { services: Service[] }) {
  return (
    <section id="services" className="block wrap">
      <SectionHead
        kicker="What I do"
        title={
          <>
            Four packs, <em>start to finish.</em>
          </>
        }
        lead="Every pack starts with a free design in 48 hours."
      />
      <div className="rows">
        {services.map((service) => (
          <Link key={service.id} className="svc reveal" href={`${pages.services.href}#${serviceAnchor(service.id)}`}>
            <h3 className="disp">{service.title}</h3>
            <p>
              <b>{service.pack}.</b> {service.text}
            </p>
            <span className="arrow" aria-hidden="true">
              <Icon name="arrowOut" strokeWidth={1.6} />
            </span>
          </Link>
        ))}
      </div>
      <MoreLink href={pages.services.href}>All services</MoreLink>
    </section>
  );
}
