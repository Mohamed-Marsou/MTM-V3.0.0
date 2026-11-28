import type { Service } from "@mtm/shared";
import type { CSSProperties } from "react";

const heights = [42, 64, 50, 82, 60, 94, 74];

/** A small moving drawing for each service. */
export default function ServiceArt({ art }: { art: Service["art"] }) {
  switch (art) {
    case "design":
      return (
        <div className="svArt svArtDesign" aria-hidden="true">
          <b className="disp">Aa</b>
          <span className="sw">
            <i />
            <i />
            <i />
            <i />
            <i />
          </span>
          <span className="pills">
            <i />
            <i />
          </span>
        </div>
      );
    case "code":
      return (
        <div className="svArt svArtCode" aria-hidden="true">
          <span className="dotsx">
            <i />
            <i />
            <i />
          </span>
          <span className="ln a" />
          <span className="ln b in" />
          <span className="ln c in" />
          <span className="ln d in2" />
          <span className="ln b in" />
          <span className="ln a" />
          <span className="caret" />
        </div>
      );
    case "dashboard":
      return (
        <div className="svArt svArtDash" aria-hidden="true">
          <span className="kp">
            <i />
            <i />
            <i />
          </span>
          <span className="bars">
            {heights.map((height, index) => (
              <i key={index} style={{ "--h": `${height}%` } as CSSProperties} />
            ))}
          </span>
        </div>
      );
    case "phones":
      return (
        <div className="svArt svArtPhones" aria-hidden="true">
          <span className="ph one">
            <i />
            <i />
            <i />
            <b />
          </span>
          <span className="ph two">
            <i />
            <span>
              <i />
              <i />
              <i />
              <i />
            </span>
            <b />
          </span>
        </div>
      );
    case "launch":
      return (
        <div className="svArt svArtLaunch" aria-hidden="true">
          {["Search", "Phones", "Security", "Tests"].map((check, index) => (
            <span key={check} style={{ "--i": index } as CSSProperties}>
              {check}
            </span>
          ))}
          <b>Ready</b>
        </div>
      );
  }
}
