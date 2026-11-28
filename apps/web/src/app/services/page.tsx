import Link from "next/link";
import FlightPath from "@/components/pages/services/FlightPath";
import FreeDesign from "@/components/pages/services/FreeDesign";
import PackDeck from "@/components/pages/services/PackDeck";
import PaymentPlan from "@/components/pages/services/PaymentPlan";
import Icon from "@/components/ui/Icon";
import JsonLd from "@/components/ui/JsonLd";
import Questions from "@/components/ui/Questions";
import Stars from "@/components/ui/Stars";
import { pages } from "@/config/site";
import { FREE_DESIGN_ANCHOR, PACKS_ANCHOR, serviceAnchor } from "@/lib/anchors";
import { getFaq, getServices } from "@/lib/content/repository";
import { breadcrumbs, pageMetadata, serviceList } from "@/lib/seo";
import "@/styles/pages/services.scss";

export const metadata = pageMetadata({
  title: pages.services.label,
  description: "Four packs through Altio: business websites, online stores, web apps and managed care. Each starts with a free design in 48 hours.",
  path: pages.services.href,
  image: "services",
});

/** Where each pack sits on the thread drawn beside the title. */
const THREAD = [
  { cx: 30, cy: 46, tx: 52, ty: 72 },
  { cx: 250, cy: 92, tx: 274, ty: 96 },
  { cx: 120, cy: 190, tx: 28, ty: 222 },
  { cx: 370, cy: 326, tx: 342, ty: 302 },
];

export default async function ServicesPage() {
  const [{ services, goals, offer, included, stops, payment }, faq] = await Promise.all([getServices(), getFaq()]);
  // The first answer of each of the first three subjects.
  const common = faq.groups.slice(0, 3).flatMap((group) => group.questions.flatMap((item) => (item.answer ? [{ question: item.question, answer: item.answer }] : [])).slice(0, 1));

  return (
    <main id="main">
      <JsonLd data={serviceList(services)} />
      <JsonLd data={breadcrumbs([{ name: pages.services.label, path: pages.services.href }])} />

      <section className="pageHero svHero wrap">
        <Stars count={36} />
        <div className="intro">
          <p className="kicker fade f1">Services</p>
          <h1 className="disp pageTitle fade">
            Four packs, <em>one free design first.</em>
          </h1>
          <p className="lead fade f2">
            Through Altio, my agency: launch, sell, build and look after. See your homepage in 48 hours, before you pay.
          </p>
          <div className="actions fade f3">
            <a className="btn" href={`#${FREE_DESIGN_ANCHOR}`} data-magnetic>
              Free design in 48 hours
            </a>
            <a className="btn ghost" href={`#${PACKS_ANCHOR}`} data-magnetic>
              See the packs
            </a>
          </div>
        </div>
        <nav className="svThread fade f2" aria-label="The packs on the thread">
          <svg viewBox="0 0 440 360" fill="none">
            <defs>
              <linearGradient id="svgThread" x1="0" y1="0" x2="1" y2="1">
                <stop className="gA" offset="0" />
                <stop className="gB" offset="1" />
              </linearGradient>
            </defs>
            <path
              pathLength={1}
              stroke="url(#svgThread)"
              d="M30 46C110 -6 240 20 250 92S110 128 120 190s210 -10 230 46s-120 40 -150 76s70 52 170 14"
            />
            {services.slice(0, THREAD.length).map((pack, index) => {
              const at = THREAD[index];
              return (
                <a key={pack.id} href={`#${serviceAnchor(pack.id)}`}>
                  {/* A larger, unseen target so each stop is easy to tap. */}
                  <circle className="hit" cx={at.cx} cy={at.cy} r="34" />
                  <circle cx={at.cx} cy={at.cy} r="11" />
                  <text x={at.tx} y={at.ty}>
                    {pack.pack}
                  </text>
                </a>
              );
            })}
          </svg>
        </nav>
      </section>

      <FreeDesign offer={offer} />

      <section className="block wrap" id={PACKS_ANCHOR} aria-labelledby="packs-title">
        <div className="head reveal">
          <div>
            <p className="kicker">The packs</p>
            <h2 className="disp h2" id="packs-title">
              What are you <em>after?</em>
            </h2>
          </div>
          <p className="lead">Pick one or more goals and the packs that help light up.</p>
        </div>
        <PackDeck packs={services} goals={goals} />
      </section>

      <section className="block wrap" aria-labelledby="included-title">
        <div className="head reveal">
          <div>
            <p className="kicker">In every pack</p>
            <h2 className="disp h2" id="included-title">
              Nothing extra <em>to pay for.</em>
            </h2>
          </div>
        </div>
        <ul className="inc">
          {included.map((item) => (
            <li key={item.title} className="panel reveal">
              <span className="capIcon">
                <Icon name={item.icon} size={22} strokeWidth={1.7} />
              </span>
              <h3 className="disp">{item.title}</h3>
              <p>{item.text}</p>
            </li>
          ))}
        </ul>
      </section>

      <section className="block wrap" aria-labelledby="flight-title">
        <div className="head reveal">
          <div>
            <p className="kicker">How it goes</p>
            <h2 className="disp h2" id="flight-title">
              Four stops, <em>something in hand at each.</em>
            </h2>
          </div>
        </div>
        <FlightPath stops={stops} />
      </section>

      <PaymentPlan payment={payment} />

      <section className="block wrap" aria-labelledby="faq-title">
        <div className="svFaq">
          <div className="svFaqHead reveal">
            <p className="kicker">Before you ask</p>
            <h2 className="disp h2" id="faq-title">
              Straight <em>answers.</em>
            </h2>
            <Link className="btn ghost" href={pages.faq.href} data-magnetic>
              All questions <span aria-hidden="true">→</span>
            </Link>
          </div>
          <Questions items={common} />
        </div>
      </section>
    </main>
  );
}
