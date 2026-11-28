import type { ServicesContent } from "@mtm/shared";
import SectionHead from "@/components/ui/SectionHead";

export default function Process({ stops }: { stops: ServicesContent["stops"] }) {
  return (
    <section id="process" className="block wrap">
      <SectionHead kicker="How it goes" title="Four quiet steps." />
      <div className="path">
        <div className="rail" aria-hidden="true">
          <i />
        </div>
        {stops.map((step) => (
          <div key={step.title} className="step reveal">
            <h3 className="disp">{step.title}</h3>
            <p>{step.text}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
