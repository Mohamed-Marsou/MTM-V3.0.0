import JsonLd from "@/components/ui/JsonLd";
import Questions from "@/components/ui/Questions";
import { pages } from "@/config/site";
import { getFaq } from "@/lib/content/repository";
import { breadcrumbs, faqPage, pageMetadata } from "@/lib/seo";
import "@/styles/pages/faq.scss";

export const metadata = pageMetadata({
  title: pages.faq.label,
  description: "Short answers about what I build, where I am based, how projects are shown here and how to reach me.",
  path: pages.faq.href,
  image: "about",
});

export default async function FaqPage() {
  const faq = await getFaq();
  const answered = faq.groups
    .flatMap((group) => group.questions)
    .flatMap(({ question, answer }) => (answer ? [{ question, answer }] : []));

  return (
    <main id="main">
      <JsonLd data={breadcrumbs([{ name: pages.faq.label, path: pages.faq.href }])} />
      <JsonLd data={faqPage(answered)} />
      <header className="pageHero wrap">
        <div className="intro">
          <p className="kicker fade f1">Questions</p>
          <h1 className="disp pageTitle fade">
            Asked often, <em>answered simply.</em>
          </h1>
        </div>
      </header>
      <section className="block wrap" aria-label="FAQ">
        <Questions items={answered} />
      </section>
    </main>
  );
}
