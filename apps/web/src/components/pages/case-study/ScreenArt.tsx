import type { CaseStudy } from "@mtm/shared";

type Art = NonNullable<CaseStudy["screens"]["items"][number]["art"]>;

const many = (count: number, className: string) => Array.from({ length: count }, (_, index) => <i key={index} className={className} />);

/** Small drawings of each screen, until there are real screenshots. */
export default function ScreenArt({ art }: { art: Art }) {
  switch (art) {
    case "home":
      return (
        <div className="csShotA" aria-hidden="true">
          <i className="t" />
          <i className="h" />
          <i className="h s" />
          <i className="blockx" />
        </div>
      );
    case "journeys":
      return (
        <div className="csShotB" aria-hidden="true">
          <i className="t" />
          {many(3, "row3")}
        </div>
      );
    case "seats":
      return (
        <div className="csShotC" aria-hidden="true">
          <i className="t" />
          <span className="grid4">
            {["", "x", "", "", "x", "", "on", "", "", "", "x", ""].map((seat, index) => (
              <b key={index} className={seat || undefined} />
            ))}
          </span>
          <i className="cta" />
        </div>
      );
    case "shop":
      return (
        <div className="csShotD" aria-hidden="true">
          <i className="t" />
          <span className="grid2">
            <b />
            <b />
            <b />
            <b />
          </span>
        </div>
      );
    case "dashboard":
      return (
        <div className="csShotE" aria-hidden="true">
          <i className="t" />
          <span className="stats">
            <b />
            <b />
            <b />
          </span>
          {many(4, "line")}
        </div>
      );
  }
}
