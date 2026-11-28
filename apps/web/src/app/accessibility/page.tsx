import Link from "next/link";
import DisplaySettings from "@/components/theme/DisplaySettings";
import JsonLd from "@/components/ui/JsonLd";
import { contactConfig, pages, site } from "@/config/site";
import { formatPhone, whatsappAddress } from "@/lib/contact/channels";
import { breadcrumbs, pageMetadata } from "@/lib/seo";
import "@/styles/pages/privacy.scss";

export const metadata = pageMetadata({
  title: pages.accessibility.label,
  description: "How this site works for everyone: what you can adjust, what has been checked, the known limits and how to report a problem.",
  path: pages.accessibility.href,
  image: "accessibility",
});

const CHECKED = "2026-11-28";

export default function AccessibilityPage() {
  const { email, whatsapp, replyTime } = contactConfig;
  const subject = encodeURIComponent(`Accessibility problem on the ${site.name} site`);

  return (
    <main id="main" className="wrap policy">
      <JsonLd data={breadcrumbs([{ name: pages.accessibility.label, path: pages.accessibility.href }])} />
      <header className="policyHead">
        <p className="kicker fade f1">Accessibility</p>
        <h1 className="disp pageTitle fade">
          Made for <em>everyone.</em>
        </h1>
        <p className="lead fade f2">
          I want this site to work for every visitor, whatever their eyes, hands, ears or device. If something gets in your way,
          tell me.
        </p>
        <p className="policyDate">
          Last checked: <time dateTime={CHECKED}>November 28, 2026</time>
        </p>
      </header>

      <div className="policyBody">
        <section aria-labelledby="aim">
          <h2 className="disp" id="aim">
            What the site aims for
          </h2>
          <p>
            The target is the Web Content Accessibility Guidelines (WCAG) 2.2, level AA. This is my own assessment: the site has
            not been audited by an outside organisation, and I don&apos;t claim that it passes every rule.
          </p>
        </section>

        <section aria-labelledby="adjust">
          <h2 className="disp" id="adjust">
            What you can adjust
          </h2>
          <div className="col settings panel">
            <DisplaySettings />
          </div>
          <p>These choices are remembered in your browser. The pause button is also in the navigation bar.</p>
          <ul>
            <li>The site follows your device&apos;s light or dark setting until you choose a sky.</li>
            <li>If your device asks for less motion, nothing moves by itself.</li>
            <li>Text follows the size set in your browser, and pages can be zoomed.</li>
            <li>High contrast and &quot;more contrast&quot; settings are honoured, and your own cursor stays.</li>
            <li>Every page can be printed without the decoration.</li>
          </ul>
        </section>

        <section aria-labelledby="works">
          <h2 className="disp" id="works">
            Keyboard and screen readers
          </h2>
          <ul>
            <li>A &quot;Skip to content&quot; link comes first on every page.</li>
            <li>Links, buttons and fields can be reached with the keyboard and show a solid outline.</li>
            <li>Pages use headings and landmarks, and pictures have a written description.</li>
            <li>The sun in the home page logo moves with the arrow keys; Home sends it back.</li>
          </ul>
        </section>

        <section aria-labelledby="limits">
          <h2 className="disp" id="limits">
            Known limits
          </h2>
          <ul>
            <li>
              The project previews are drawings of screens. Each has a short description, but the small lettering inside a drawing
              does not grow with your text size.
            </li>
            <li>The 3D logo is decoration: what it looks like as it turns is not described.</li>
            <li>The contact form is delivered by an outside service, and WhatsApp is an outside app, with their own pages.</li>
            <li>The site is in English only for now.</li>
            <li>
              It is checked with automated tools in the Chrome and Safari engines. It has not yet been tested with every screen
              reader and device.
            </li>
          </ul>
        </section>

        <section aria-labelledby="report">
          <h2 className="disp" id="report">
            Report a problem
          </h2>
          <p>
            Tell me the page, what you tried, what happened, and your device, browser and any assistive technology.{" "}
            {replyTime ? `I'll reply within ${replyTime}.` : "I'll reply as soon as I can, and say what I will change."}
          </p>
          <ul>
            {email && (
              <li>
                Email: <a href={`mailto:${email}?subject=${subject}`}>{email}</a>
              </li>
            )}
            {whatsapp && (
              <li>
                WhatsApp:{" "}
                <a href={whatsappAddress(whatsapp)} rel="noopener noreferrer">
                  {formatPhone(whatsapp)}
                </a>
              </li>
            )}
            <li>
              Or use the <Link href={pages.contact.href}>contact page</Link>.
            </li>
          </ul>
          <p>If you need something from this site in another form, ask and I&apos;ll send it.</p>
        </section>
      </div>
    </main>
  );
}
