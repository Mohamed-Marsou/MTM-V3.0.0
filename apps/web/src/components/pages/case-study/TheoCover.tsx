import { RouteBus, TicketClock } from "./CoverMotion";

const PHONE_SEATS = ["x", "", "x", "", "", "on", "", "x", "", "", "", ""];

/** The bus tour template, drawn: its booking window, a phone and a held ticket. */
export default function TheoCover() {
  return (
    <div className="csCover" data-parallax role="img" aria-label="Illustration of the booking site on a laptop and a phone">
      <div className="csWindow" aria-hidden="true">
        <div className="csTop">
          <span className="csMono">TH</span>
          <span className="csNav">
            <span>Journeys</span>
            <span>Photos</span>
            <span>Shop</span>
          </span>
          <span className="csLime">Book a seat</span>
        </div>
        <p className="disp csHeadline">Pick your seat.</p>
        <svg className="csRoute" viewBox="0 0 400 90" fill="none">
          <path id="csRoutePath" d="M10 70C60 70 70 24 130 30S210 82 260 62S330 10 390 18" />
          <g className="csStops">
            <rect x="5" y="65" width="10" height="10" />
            <rect x="125" y="25" width="10" height="10" />
            <rect x="255" y="57" width="10" height="10" />
            <rect x="385" y="13" width="10" height="10" />
          </g>
          <RouteBus />
        </svg>
        <div className="csTiles">
          {[0, 1, 2].map((tile) => (
            <span key={tile}>
              <i />
              <b />
            </span>
          ))}
        </div>
      </div>
      <div className="csPhone" aria-hidden="true">
        <span className="csPhoneTitle">Choose a seat</span>
        <span className="csPhoneSeats">
          {PHONE_SEATS.map((seat, index) => (
            <i key={index} className={seat || undefined} />
          ))}
        </span>
        <span className="csPhoneBtn">Hold for 48 hours</span>
      </div>
      <div className="csTicket" aria-hidden="true">
        <small>Seat 2B held</small>
        <TicketClock />
      </div>
    </div>
  );
}
