import Link from "next/link";
import FlightPath from "@/components/pages/services/FlightPath";
import GoalPicker from "@/components/pages/services/GoalPicker";
import JsonLd from "@/components/ui/JsonLd";
import Stars from "@/components/ui/Stars";
import { pages } from "@/config/site";
import { FAQ_ANCHOR, GOALS_ANCHOR, serviceAnchor } from "@/lib/anchors";
import { getServices } from "@/lib/content/repository";
import { breadcrumbs, faqPage, pageMetadata, serviceList } from "@/lib/seo";
import "@/styles/pages/services.scss";

export const metadata = pageMetadata({
  title: pages.services.label,
  description: "Interface design, front end, back end and admin, mobile app design and launch quality from one person, with four clear steps.",
  path: pages.services.href,
  image: "services",
});

/** Where each service sits on the thread drawing. */
const THREAD = [
  { cx: 30, cy: 46, tx: 52, ty: 72 },
  { cx: 250, cy: 92, tx: 274, ty: 96 },
  { cx: 120, cy: 190, tx: 28, ty: 222 },
  { cx: 350, cy: 236, tx: 330, ty: 208 },
  { cx: 370, cy: 326, tx: 342, ty: 302 },
];

export default async function ServicesPage() {
  const { services, goals, stops, questions } = await getServices();
  const answered = questions.flatMap((item) => (item.answer ? [{ question: item.question, answer: item.answer }] : []));

  return (
    <main id="main">
      <JsonLd data={serviceList(services)} />
      {answered.length > 0 && <JsonLd data={faqPage(answered)} />}
      <JsonLd data={breadcrumbs([{ name: pages.services.label, path: pages.services.href }])} />

      <section className="pageHero svHero wrap">
        <Stars count={36} />
        <div className="intro">
          <p className="kicker fade f1">Services</p>
          <h1 className="disp pageTitle fade">
            One thread, <em>start to finish.</em>
          </h1>
          <p className="lead fade f2">Design, code, back end and launch from one person, so nothing gets lost between hand-offs.</p>
          <div className="actions fade f3">
            <a className="btn" href={`#${GOALS_ANCHOR}`} data-magnetic>
              Find what you need
            </a>
          </div>
        </div>
        <nav className="svThread fade f2" aria-label="The services on the thread">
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
            {services.slice(0, THREAD.length).map((service, index) => {
              const at = THREAD[index];
              return (
                <a key={service.id} href={`#${serviceAnchor(service.id)}`}>
                  {/* A larger, unseen target so each stop is easy to tap. */}
                  <circle className="hit" cx={at.cx} cy={at.cy} r="34" />
                  <circle cx={at.cx} cy={at.cy} r="11" />
                  <text x={at.tx} y={at.ty}>
                    {service.short}
                  </text>
                </a>
              );
            })}
          </svg>
        </nav>
      </section>

      <section className="block wrap" id={GOALS_ANCHOR} aria-labelledby="goals-title">
        <div className="head reveal">
          <div>
            <p className="kicker">Start here</p>
            <h2 className="disp h2" id="goals-title">
              What are you <em>after?</em>
            </h2>
          </div>
          <p className="lead">Pick one or more. The thread below lights up the parts that help.</p>
        </div>
        <GoalPicker goals={goals} services={services} />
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

      {answered.length > 0 && (
        <section className="block wrap" id={FAQ_ANCHOR} aria-labelledby="faq-title">
          <div className="svFaq">
            <div className="svFaqHead reveal">
              <p className="kicker">Before you ask</p>
              <h2 className="disp h2" id="faq-title">
                Straight <em>answers.</em>
              </h2>
              <p className="lead">
                Something else on your mind? <Link href={pages.contact.href}>Ask me directly</Link>.
              </p>
            </div>
            <div className="svQs">
              {answered.map((item, index) => (
                <details key={item.question} className="reveal" open={index === 0}>
                  <summary>
                    {item.question}
                    <i aria-hidden="true">+</i>
                  </summary>
                  <p>{item.answer}</p>
                </details>
              ))}
            </div>
          </div>
        </section>
      )}
    </main>
  );
}
