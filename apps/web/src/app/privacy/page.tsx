import Mtm from "@/components/ui/Mtm";
import JsonLd from "@/components/ui/JsonLd";
import { contactConfig, features, pages, site } from "@/config/site";
import { breadcrumbs, pageMetadata } from "@/lib/seo";
import "@/styles/pages/privacy.scss";

export const metadata = pageMetadata({
  title: pages.privacy.label,
  description: "How this site treats your information: no advertising, and your message goes only where you send it. Plain words, nothing hidden.",
  path: pages.privacy.href,
  image: "privacy",
});

export default function PrivacyPage() {
  const { apiUrl, formEndpoint, email, whatsapp } = contactConfig;

  return (
    <main id="main" className="wrap policy">
      <JsonLd data={breadcrumbs([{ name: pages.privacy.label, path: pages.privacy.href }])} />
      <header className="policyHead">
        <p className="kicker fade f1">Privacy</p>
        <h1 className="disp pageTitle fade">
          Your words stay <em>yours.</em>
        </h1>
        <p className="lead fade f2">
          This is the personal site of {site.fullName} (<Mtm />), based in {site.location}. Here is everything it does with
          your information.
        </p>
      </header>

      <div className="policyBody">
        <section aria-labelledby="not-collected">
          <h2 className="disp" id="not-collected">
            No advertising
          </h2>
          <p>The site runs no advertising tools. Nothing follows you to other sites. Fonts and images come from this site itself.</p>
        </section>

        <section aria-labelledby="your-browser">
          <h2 className="disp" id="your-browser">
            What stays in your browser
          </h2>
          <ul>
            <li>Your choice of day or night sky, if you make it, so the site looks the same next time.</li>
            <li>A note that the opening animation has played, so it does not play again.</li>
            <li>A copy of this site&apos;s pages and files, so it opens quickly and works without a connection.</li>
          </ul>
          <p>All of this stays on your device. You can remove them by clearing this site&apos;s data in your browser.</p>
        </section>

        <section aria-labelledby="messages">
          <h2 className="disp" id="messages">
            When you write to me
          </h2>
          {apiUrl ? (
            <p>
              The contact form sends your name, email address and message to this site&apos;s server so that I can read it and
              reply. I do not use it for anything else or pass it on.
            </p>
          ) : formEndpoint ? (
            <>
              <p>
                When you press &quot;Send my note&quot;, your name, email address and message go to{" "}
                <a href="https://formsubmit.co" rel="noopener noreferrer">
                  FormSubmit
                </a>
                , a service that turns a form into an email to my inbox. It keeps a copy for about 30 days, under its own
                privacy policy. I use your details only to reply to you.
              </p>
              {whatsapp && (
                <p>
                  If you choose WhatsApp instead, the site opens it with your message written and nothing is sent until you
                  press send there. WhatsApp handles it under its own privacy policy.
                </p>
              )}
            </>
          ) : email || whatsapp ? (
            <p>
              The contact form writes your message and opens it in{" "}
              {email && whatsapp ? "WhatsApp or your email app, whichever you choose" : email ? "your email app" : "WhatsApp"}.
              Nothing is sent until you press send there, and the site keeps no copy.
              {whatsapp ? " Messages sent through WhatsApp are also handled by WhatsApp under its own privacy policy." : ""}
            </p>
          ) : (
            <p>The contact form is not connected yet, so nothing you type in it leaves your browser.</p>
          )}
          <p>I keep messages only as long as needed to answer you and to follow up on the work we discuss.</p>
        </section>

        {features.chat && (
          <section aria-labelledby="chat">
            <h2 className="disp" id="chat">
              The chat helper
            </h2>
            <p>
              The helper in the corner gives automatic replies. What you type stays on the page you are using and is not saved.
              It is sent only if you open one of the links it offers, such as WhatsApp or email, and press send there.
            </p>
          </section>
        )}
      </div>
    </main>
  );
}
