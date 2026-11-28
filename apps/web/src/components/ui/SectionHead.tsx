import type { ReactNode } from "react";

function Title({ children }: { children: ReactNode }) {
  return <h2 className="disp h2">{children}</h2>;
}

interface SectionHeadProps {
  kicker: string;
  title: ReactNode;
  lead?: ReactNode;
}

/** Eyebrow, heading and an optional line beside them. */
function SectionHead({ kicker, title, lead }: SectionHeadProps) {
  return (
    <div className="head reveal">
      <div>
        <p className="kicker">{kicker}</p>
        <Title>{title}</Title>
      </div>
      {lead && <p className="lead">{lead}</p>}
    </div>
  );
}

SectionHead.Title = Title;

export default SectionHead;
