import SectionHead from "@/components/ui/SectionHead";
import { steps } from "@/content/build";

export default function Process() {
  return (
    <section id="process" className="block wrap">
      <SectionHead kicker="How it goes" title="Four quiet steps." />
      <div className="path">
        <div className="rail" aria-hidden="true">
          <i />
        </div>
        {steps.map((step) => (
          <div key={step.title} className="step reveal">
            <h3 className="disp">{step.title}</h3>
            <p>{step.text}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
