import Clock from "@/components/ui/Clock";
import SectionHead from "@/components/ui/SectionHead";
import { site } from "@/config/site";

const ALWAYS = ["Search-ready pages", "Phone-first layouts", "Security basics", "Tests on what must not break"];

export default function Now() {
  return (
    <section id="now" className="block wrap">
      <SectionHead
        kicker="Extra"
        title={
          <>
            Right <em>now.</em>
          </>
        }
      />
      <div className="bento">
        <div className="tile reveal">
          <span>On my desk</span>
          <p className="disp big">A habit app built to still matter a year from now.</p>
          <p className="note">Planning and product design.</p>
        </div>
        <div className="tile reveal">
          <span>My local time · {site.location}</span>
          <p className="disp clock">
            <Clock />
          </p>
          <p className="note">Send a message any hour. I&apos;ll read it when I&apos;m up.</p>
        </div>
        <div className="tile reveal">
          <span>In every build</span>
          <ul className="always">
            {ALWAYS.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
          <p className="note">Not extras. Part of the job.</p>
        </div>
      </div>
    </section>
  );
}
