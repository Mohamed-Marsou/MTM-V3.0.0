import type { ServicesContent } from "@mtm/shared";
import type { CSSProperties } from "react";

/** Paying in three parts, drawn as a moon filling up. */
export default function PaymentPlan({ payment }: { payment: ServicesContent["payment"] }) {
  const paidBy = payment.parts.map((_, index) => payment.parts.slice(0, index + 1).reduce((sum, part) => sum + part.share, 0));

  return (
    <section className="block wrap" id="payment" aria-labelledby="pay-title">
      <div className="head reveal">
        <div>
          <p className="kicker">Payment plan</p>
          <h2 className="disp h2" id="pay-title">
            Pay in <em>three steps.</em>
          </h2>
        </div>
        <p className="lead">You pay as you see the work, never all at once.</p>
      </div>
      <ol className="pay">
        {payment.parts.map((part, index) => (
          <li key={part.when} className="panel reveal">
            <span className="payMoon" style={{ "--paid": `${paidBy[index]}%` } as CSSProperties} aria-hidden="true" />
            <b className="disp">{part.share}%</b>
            <h3>{part.when}</h3>
            <p>{part.text}</p>
          </li>
        ))}
      </ol>
      <p className="payNote reveal">{payment.note}</p>
    </section>
  );
}
