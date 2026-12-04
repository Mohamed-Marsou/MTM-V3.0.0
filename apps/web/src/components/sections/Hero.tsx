import Link from "next/link";
import Icon from "@/components/ui/Icon";
import Stars from "@/components/ui/Stars";
import { pages, site } from "@/config/site";
import HeroMark from "./HeroMark";

function Word({ delay, accent, children }: { delay: number; accent?: boolean; children: string }) {
  return (
    <span className={`mask d${delay}`}>
      <span>{accent ? <em>{children}</em> : children}</span>
    </span>
  );
}

export default function Hero() {
  return (
    <section className="hero wrap" data-parallax>
      <Stars count={70} />

      <div className="heroText">
        <p className="kicker fade f1">
          <span>
            {site.fullName} · Software engineer
          </span>
        </p>
        <h1 className="disp title">
          <span className="line">
            <Word delay={1}>I</Word> <Word delay={2}>build</Word> <Word delay={3}>things</Word>
          </span>{" "}
          <span className="line">
            <Word delay={4} accent>
              that
            </Word>{" "}
            <Word delay={4} accent>
              hold
            </Word>{" "}
            <Word delay={5} accent>
              up.
            </Word>
          </span>
        </h1>
        <p className="lead fade f2">
          Websites and apps that look good, stay reliable and make sense to the people using them every day.
        </p>
        <div className="actions fade f3">
          <Link className="btn lively" href={pages.contact.href} data-magnetic>
            Start a conversation
            <Icon name="arrowRight" size={18} strokeWidth={2} />
          </Link>
          <Link className="btn ghost" href={pages.work.href} data-magnetic>
            See the work
          </Link>
        </div>
      </div>

      <div className="orb">
        <div className="layer stars" aria-hidden="true" />
        <div className="layer orbit o2" aria-hidden="true">
          <span className="sat" />
        </div>
        <div className="layer orbit o1" aria-hidden="true">
          <span className="sat" />
        </div>
        <div className="layer corona" aria-hidden="true" />
        <div className="layer ringfire" aria-hidden="true" />
        <div className="moonIn">
          <div className="moon">
            <svg className="ringText" viewBox="0 0 200 200" aria-hidden="true">
              <defs>
                <path id="heroCircle" d="M100 100m-86 0a86 86 0 1 1 172 0a86 86 0 1 1-172 0" />
              </defs>
              <text>
                <textPath href="#heroCircle" textLength="536">
                  DESIGN · CODE · MOTION · DETAIL ·
                </textPath>
              </text>
            </svg>
            <HeroMark />
          </div>
        </div>
      </div>

      <div className="scrollCue fade f3" aria-hidden="true">
        <span className="cueLine" />
        Scroll
      </div>
    </section>
  );
}
