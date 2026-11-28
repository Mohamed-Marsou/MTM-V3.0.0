import Link from "next/link";
import TwoSkies from "@/components/pages/contact/TwoSkies";
import ContactStudio from "@/components/sections/contact/ContactStudio";
import Icon from "@/components/ui/Icon";
import JsonLd from "@/components/ui/JsonLd";
import Stars from "@/components/ui/Stars";
import { contactConfig, pages, site } from "@/config/site";
import type { IconName } from "@/content/icons";
import { FAQ_ANCHOR } from "@/lib/anchors";
import { contactChannels, type ChannelId } from "@/lib/contact/channels";
import { getFaq } from "@/lib/content/repository";
import { breadcrumbs, contactPage, pageMetadata } from "@/lib/seo";
import "@/styles/pages/contact.scss";

const DESCRIPTION = "Tell MTM what you are building, from a website or booking system to a dashboard, mobile app or secure web app, and watch the letter write itself.";

export const metadata = pageMetadata({ title: pages.contact.label, description: DESCRIPTION, path: pages.contact.href, image: "contact" });

const WAYS: Record<ChannelId, { icon: IconName; tone: string; text: string }> = {
  email: { icon: "mail", tone: "tEmber", text: "Best for longer ideas and files." },
  whatsapp: { icon: "chat", tone: "tMint", text: "Best for a quick question." },
  github: { icon: "code", tone: "tPeri", text: "See how the code is written." },
  linkedin: { icon: "link", tone: "tRose", text: "Keep in touch for later." },
};

export default async function ContactPage() {
  const channels = contactChannels(contactConfig);
  const hasAnswers = (await getFaq()).groups.some((group) => group.questions.some((item) => item.answer));
  const reply = contactConfig.replyTime ? `You'll hear back within ${contactConfig.replyTime}.` : "You'll hear back as soon as I can.";
  const steps = [
    { title: "I read it", text: `Your note comes straight to me. ${reply}` },
    { title: "We talk it through", text: "A short call or a few messages, until the goal is clear to both of us." },
    { title: "You get a plan", text: "Pages, timing and the next step, on one page you can say yes or no to." },
  ];

  return (
    <main id="main">
      <JsonLd data={contactPage(DESCRIPTION)} />
      <JsonLd data={breadcrumbs([{ name: pages.contact.label, path: pages.contact.href }])} />

      <section className="wrap ctHead">
        <Stars count={40} />
        <div className="cHead fade">
          <p className="kicker">Contact me</p>
          <h1 className="disp talk">
            Let&apos;s make it <em>glow.</em>
          </h1>
          <p className="lead">Pick what you need and watch your message write itself.</p>
        </div>
      </section>

      <section className="wrap" aria-label="Write to MTM">
        <ContactStudio className="enter" variant="page" />
      </section>

      {channels.length > 0 && (
        <section className="block wrap" aria-labelledby="ways-title">
          <div className="head reveal">
            <div>
              <p className="kicker">Or directly</p>
              <h2 className="disp h2" id="ways-title">
                Pick your <em>channel.</em>
              </h2>
            </div>
          </div>
          <ul className="ctWays">
            {channels.map((channel) => {
              const way = WAYS[channel.id];
              return (
                <li key={channel.id} className={`reveal ${way.tone}`}>
                  <a
                    className="ctWay panel"
                    href={channel.href}
                    target={channel.href.startsWith("https:") ? "_blank" : undefined}
                    rel="me noopener noreferrer"
                  >
                    <span className="capIcon">
                      <Icon name={way.icon} size={24} strokeWidth={1.7} />
                    </span>
                    <h3 className="disp">{channel.label}</h3>
                    <p>{way.text}</p>
                    <span className="ctValue">{channel.value}</span>
                  </a>
                </li>
              );
            })}
            <li className="reveal tPeri">
              <div className="ctWay panel ctPlace">
                <span className="capIcon">
                  <Icon name="pin" size={24} strokeWidth={1.7} />
                </span>
                <h3 className="disp">Address</h3>
                <p>Where the work gets made.</p>
                <span className="ctValue">{site.location}</span>
              </div>
            </li>
          </ul>
        </section>
      )}

      <section className="block wrap" aria-labelledby="clocks-title">
        <TwoSkies />
      </section>

      <section className="block wrap" aria-labelledby="after-title">
        <div className="head reveal">
          <div>
            <p className="kicker">After you press send</p>
            <h2 className="disp h2" id="after-title">
              What happens <em>next.</em>
            </h2>
          </div>
        </div>
        <ol className="ctNext">
          {steps.map((step, index) => (
            <li key={step.title} className="reveal">
              <span className="ctNo" aria-hidden="true">
                {index + 1}
              </span>
              <h3 className="disp">{step.title}</h3>
              <p>{step.text}</p>
            </li>
          ))}
        </ol>
        {hasAnswers && (
          <p className="ctAsk reveal">
            Wondering how it works?{" "}
            <Link className="more" href={`${pages.faq.href}#${FAQ_ANCHOR}`}>
              Read the answers <span aria-hidden="true">→</span>
            </Link>
          </p>
        )}
      </section>
    </main>
  );
}
