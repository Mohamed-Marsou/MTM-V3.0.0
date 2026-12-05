import Mtm from "@/components/ui/Mtm";
import Link from "next/link";
import SocialDock from "@/components/layout/SocialDock";
import DisplaySettings from "@/components/theme/DisplaySettings";
import Clock from "@/components/ui/Clock";
import Icon from "@/components/ui/Icon";
import { contactConfig, cvRequest, navLinks, pages, site } from "@/config/site";
import { contactChannels } from "@/lib/contact/channels";

export default function Footer() {
  const channels = contactChannels(contactConfig);

  return (
    <footer className="footer">
      <div className="footTop wrap">
        <div className="lede">
          <h2 className="disp">
            Got an idea that <em>keeps you up?</em>
          </h2>
          <Link className="btn" href={pages.contact.href} data-magnetic>
            Tell me about it
          </Link>
        </div>

        <nav className="col" aria-label="Footer">
          <span>Explore</span>
          {[...navLinks, pages.contact].map((link) => (
            <Link key={link.href} href={link.href}>
              {link.label}
            </Link>
          ))}
          <a href={cvRequest.href} target="_blank" rel="noopener noreferrer" aria-label="CV, ask for it on WhatsApp">
            {pages.cv.label}
          </a>
        </nav>

        <div className="col">
          {channels.length > 0 && (
            <>
              <span>Find me</span>
              {channels.map((channel) => (
                <a
                  key={channel.id}
                  href={channel.href}
                  target={channel.href.startsWith("https:") ? "_blank" : undefined}
                  rel="me noopener noreferrer"
                >
                  {channel.label}
                </a>
              ))}
            </>
          )}
          <DisplaySettings />
        </div>

        <div className="badgeBox">
          <a className="badge" href="#top" aria-label="Back to top">
            <Icon name="arrowUp" size={34} strokeWidth={1.4} className="up" />
          </a>
          {/* Decoration that sits over the link and lets clicks through. */}
          <svg className="ring" viewBox="0 0 148 148" aria-hidden="true">
            <defs>
              <path id="footCircle" d="M74 74m-58 0a58 58 0 1 1 116 0a58 58 0 1 1-116 0" />
            </defs>
            <text>
              <textPath href="#footCircle" textLength="362">
                BACK TO THE TOP · BACK TO THE TOP ·
              </textPath>
            </text>
          </svg>
        </div>
      </div>

      <SocialDock />

      <div className="footBase wrap">
        <span>
          © {new Date().getFullYear()} <Mtm />. The work is the portrait.
        </span>
        <span>
          <Clock /> in {site.location}
        </span>
        <span className="footLinks">
          {[pages.faq, pages.accessibility, pages.privacy].map((page) => (
            <Link key={page.href} className="footLink" href={page.href}>
              {page.label}
            </Link>
          ))}
        </span>
      </div>
      <div className="horizonWrap" aria-hidden="true">
        <div className="horizon">
          <span className="horizonSun" />
        </div>
      </div>
    </footer>
  );
}
