import type { ServicesContent } from "@mtm/shared";
import Link from "next/link";
import { pages } from "@/config/site";
import { FAQ_ANCHOR, FREE_DESIGN_ANCHOR } from "@/lib/anchors";

/** The offer that starts every pack: a design to look at before paying. */
export default function FreeDesign({ offer }: { offer: ServicesContent["offer"] }) {
  return (
    <section className="block wrap" id={FREE_DESIGN_ANCHOR} aria-labelledby="free-title">
      <div className="free reveal">
        <div className="freeClock" aria-hidden="true">
          <svg viewBox="0 0 200 200">
            <circle className="freeTrack" cx="100" cy="100" r="86" />
            <circle className="freeRun" cx="100" cy="100" r="86" pathLength={1} />
          </svg>
          <span className="freeHand">
            <i />
          </span>
          <b className="disp">48h</b>
          <small>Free</small>
        </div>

        <div className="freeText">
          <p className="kicker">Before you pay</p>
          <h2 className="disp h2" id="free-title">
            {offer.title.text} <em>{offer.title.accent}</em>
          </h2>
          <p className="lead">{offer.text}</p>
          <ol className="freeSteps">
            {offer.steps.map((step) => (
              <li key={step.title}>
                <small>{step.when}</small>
                <b>{step.title}</b>
                <span>{step.text}</span>
              </li>
            ))}
          </ol>
          <Link className="btn" href={`${pages.contact.href}?needs=website`} data-magnetic>
            Get my free design <span aria-hidden="true">→</span>
          </Link>
          <p className="freeNote">
            {offer.note} <Link href={`${pages.faq.href}#${FAQ_ANCHOR}`}>Common questions</Link>
          </p>
        </div>
      </div>
    </section>
  );
}
