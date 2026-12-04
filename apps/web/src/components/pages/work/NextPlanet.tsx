import Link from "next/link";
import Icon from "@/components/ui/Icon";
import Stars from "@/components/ui/Stars";
import { contactConfig, pages } from "@/config/site";
import { whatsappAddress } from "@/lib/contact/channels";

/** The closing invitation: an empty orbit waiting for the visitor's project. */
export default function NextPlanet() {
  return (
    <section className="block wrap" aria-labelledby="next-title">
      <div className="wkLaunch reveal">
        <Stars count={40} />
        <div className="wkSystem" aria-hidden="true">
          <span className="wkOrbit o1">
            <i />
          </span>
          <span className="wkOrbit o2">
            <i />
          </span>
          <span className="wkEmpty">
            <span>You?</span>
          </span>
        </div>
        <div className="wkInvite">
          <p className="kicker">The next project</p>
          <h2 className="disp h2" id="next-title">
            There&apos;s room for <em>your planet.</em>
          </h2>
          <p className="lead">Tell me what you are building. A website, an app, a dashboard or something else.</p>
          <div className="wkWays">
            <Link className="btn lively" href={pages.contact.href} data-magnetic>
              Say hello
              <Icon name="arrowRight" size={18} strokeWidth={2} />
            </Link>
            {contactConfig.whatsapp && (
              <a className="btn ghost" href={whatsappAddress(contactConfig.whatsapp)} target="_blank" rel="noopener noreferrer" data-magnetic>
                Ask on WhatsApp
              </a>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
