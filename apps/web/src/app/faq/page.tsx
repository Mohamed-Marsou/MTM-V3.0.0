import Link from "next/link";
import FaqBrowser from "@/components/pages/faq/FaqBrowser";
import JsonLd from "@/components/ui/JsonLd";
import Stars from "@/components/ui/Stars";
import { contactConfig, pages } from "@/config/site";
import { FAQ_ANCHOR, FREE_DESIGN_ANCHOR } from "@/lib/anchors";
import { whatsappAddress } from "@/lib/contact/channels";
import { getFaq } from "@/lib/content/repository";
import { breadcrumbs, faqPage, pageMetadata } from "@/lib/seo";
import "@/styles/pages/faq.scss";

export const metadata = pageMetadata({
  title: pages.faq.label,
  description: "Free design in 48 hours, up to 72 for complex work. Payment in three steps, build times, ownership and what happens after launch.",
  path: pages.faq.href,
  image: "faq",
});

export default async function FaqPage() {
  const { groups } = await getFaq();
  // A question without an answer is not shown.
  const answered = groups
    .map((group) => ({
      id: group.id,
      title: group.title,
      questions: group.questions.flatMap((item) => (item.answer ? [{ question: item.question, answer: item.answer }] : [])),
    }))
    .filter((group) => group.questions.length > 0);

  return (
    <main id="main">
      <JsonLd data={faqPage(answered.flatMap((group) => group.questions))} />
      <JsonLd data={breadcrumbs([{ name: pages.faq.label, path: pages.faq.href }])} />

      <section className="pageHero fqHero wrap">
        <Stars count={40} />
        <div className="fqOrbit fade f2" aria-hidden="true">
          <span className="fqRing" />
          <span className="fqRing two" />
          <b className="disp">?</b>
          <i>48h</i>
          <i>30%</i>
          <i>24/7</i>
        </div>
        <div className="intro">
          <p className="kicker fade f1">Questions</p>
          <h1 className="disp pageTitle fade">
            Straight <em>answers.</em>
          </h1>
          <p className="lead fade f2">The free design, payment, timing and what happens after your site is live.</p>
        </div>
      </section>

      <section className="block wrap" id={FAQ_ANCHOR} aria-label="All questions">
        <FaqBrowser groups={answered} />
      </section>

      <section className="block wrap" aria-labelledby="ask-title">
        <div className="fqAsk panel reveal">
          <h2 className="disp h2" id="ask-title">
            Something <em>else?</em>
          </h2>
          <p className="lead">Ask me directly, or start with your free design.</p>
          <div className="fqWays">
            <Link className="btn" href={`${pages.services.href}#${FREE_DESIGN_ANCHOR}`} data-magnetic>
              Free design in 48 hours
            </Link>
            {contactConfig.whatsapp && (
              <a className="btn ghost" href={whatsappAddress(contactConfig.whatsapp)} target="_blank" rel="noopener noreferrer" data-magnetic>
                Ask on WhatsApp
              </a>
            )}
            <Link className="btn ghost" href={pages.contact.href} data-magnetic>
              Write to me
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}
