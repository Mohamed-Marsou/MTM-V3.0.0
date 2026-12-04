/**
 * Previews drawn in markup, standing in until there are real screenshots. Swap a
 * cover for a WebP image when one exists.
 */
import type { Project } from "@mtm/shared";

const bar = (width: string, color: string, height?: number) => (
  <div className="bar" style={{ width, background: color, height }} />
);

function Agency() {
  return (
    <div className="screen web mockPad" style={{ background: "#ffffff", gap: 24 }}>
      <div className="row" style={{ justifyContent: "space-between", color: "#10234f", fontWeight: 700 }}>
        <span>Altio</span>
        <span className="mockNav">
          <span>Work</span>
          <span className="mockExtra">Services</span>
          <span>Contact</span>
        </span>
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: 14, paddingTop: 18 }}>
        {bar("74%", "#10234f", 26)}
        {bar("52%", "linear-gradient(90deg, #1d63d6, #55cbe8)", 26)}
        {bar("62%", "#d9e0ee")}
        {bar("110px", "#1d63d6", 36)}
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(3, minmax(0, 1fr))", gap: 14, flex: 1, paddingTop: 12 }}>
        {["#edf3fc", "#e2f4fa", "#edf3fc"].map((color, index) => (
          <div key={index} style={{ borderRadius: 14, background: color }} />
        ))}
      </div>
    </div>
  );
}

// "t" is a taken seat; the others are free or blinking.
const SEATS = ["t", "", "s2", "t", "s3", "t", "", "s4", "", "s2", "t", ""];

function Booking() {
  return (
    <div
      className="screen web mockPad"
      style={{ background: "#e6e9ef", borderRadius: 0, gap: 22, boxShadow: "14px 14px 0 #141a3a" }}
    >
      <div className="row" style={{ justifyContent: "space-between", color: "#141a3a", fontWeight: 700 }}>
        <span className="mockSmall">THEO HARTLEY</span>
        <span className="mockSmall" style={{ background: "#c8f04b", padding: "4px 10px" }}>Book a seat</span>
      </div>
      <div className="disp mockTitle" style={{ color: "#141a3a" }}>
        Pick your seat.
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4, minmax(0, 1fr))", gap: 14, maxWidth: 320 }}>
        {SEATS.map((seat, index) => (
          <div key={index} className={`seat ${seat === "t" ? "taken" : seat}`} />
        ))}
      </div>
    </div>
  );
}

const BOARD = [
  { title: "New", tickets: [{ tone: "#b85a36", lines: ["70%", "90%", "50%"] }, { tone: "#b85a36", lines: ["55%", "80%"] }] },
  { title: "Preparing", tickets: [{ tone: "#d99a3d", lines: ["65%", "85%", "70%"] }] },
  { title: "Ready", tickets: [{ tone: "#5f8a5a", lines: ["60%", "75%"] }] },
];

function Cafe() {
  return (
    <div className="screen web mockPad" style={{ background: "#f4e9dc", gap: 20 }}>
      <div className="row" style={{ justifyContent: "space-between", color: "#4a2616", fontWeight: 700 }}>
        <span>halfway</span>
        <span className="mockSmall">Live orders</span>
      </div>
      <div
        className="mockBoard"
        style={{ color: "#4a2616", fontWeight: 700 }}
      >
        {BOARD.map((column, columnIndex) => (
          <div key={column.title} style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            <span>{column.title}</span>
            {column.tickets.map((ticket, ticketIndex) => (
              <div key={ticketIndex} className={`ticket t${((columnIndex + ticketIndex) % 3) + 1}`}>
                {ticket.lines.map((width, line) => (
                  <div key={line} className="bar" style={{ width, background: line === 0 ? ticket.tone : "#e6d3c0" }} />
                ))}
              </div>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

// 1 is a day kept, 0 a day missed.
const DAYS = "11101111000111111101111111011111110";

function Habit() {
  return (
    <div className="screen habitPhone">
      <div className="disp" style={{ fontSize: 28 }}>
        Welcome back.
      </div>
      <div className="dots" aria-hidden="true">
        {[...DAYS].map((day, index) => (
          <i key={index} className={day === "1" ? "on" : undefined} />
        ))}
      </div>
      <div style={{ fontSize: 14, color: "#b9bbcb" }}>A missed day is a pause, not a reset.</div>
    </div>
  );
}

function Shop() {
  return (
    <div className="screen web shop">
      <div className="shopBar">
        <span className="shopName">DEVERDA</span>
        <span className="mockNav">
          <span>Shop</span>
          <span className="mockExtra">About</span>
          <span>Contact</span>
        </span>
        <span className="shopBag">
          <i />
        </span>
      </div>
      <div className="shopHero">
        <div className="shopWords">
          <span className="disp shopTitle">Golden argan, every day.</span>
          <span className="shopAdd">Add to bag</span>
        </div>
        <div className="shopShelf">
          <span className="flask serum" />
          <span className="flask tall" />
          <span className="flask" />
        </div>
      </div>
      <div className="shopRow">
        {["Shampoo", "Argan oil", "Conditioner"].map((product, index) => (
          <span key={product} className="shopItem">
            <i className={index === 1 ? "flask serum" : "flask"} />
            <small>{product}</small>
          </span>
        ))}
      </div>
      <div className="shopFind">
        <span>Search visibility · UAE</span>
        <svg viewBox="0 0 120 36" preserveAspectRatio="none">
          <path pathLength={1} d="M2 32L20 29L36 31L52 24L68 22L84 13L100 11L118 3" />
        </svg>
      </div>
    </div>
  );
}

function School() {
  return (
    <div className="screen web mockPad" style={{ background: "#fbf7ef", gap: 20 }}>
      <div className="row" style={{ justifyContent: "space-between", color: "#14352b", fontWeight: 700 }}>
        <span>Ibn Battouta</span>
        <span className="mockNav">
          <span>École</span>
          <span className="mockExtra">Programmes</span>
          <span>Admissions</span>
        </span>
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: 14, paddingTop: 18 }}>
        {bar("66%", "#14352b", 26)}
        {bar("48%", "#c9822f", 26)}
        {bar("58%", "#e4dccb")}
        {bar("140px", "#1f6b52", 36)}
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4, minmax(0, 1fr))", gap: 12, flex: 1, paddingTop: 12 }}>
        {["#e8f0e6", "#f6e9d4", "#e8f0e6", "#f6e9d4"].map((color, index) => (
          <div key={index} style={{ borderRadius: 14, background: color }} />
        ))}
      </div>
    </div>
  );
}

const COVERS: Record<Project["cover"], { Art: () => React.JSX.Element; className: string; label: string }> = {
  agency: { Art: Agency, className: "coverAltio", label: "Illustrated preview of the Altio website" },
  booking: { Art: Booking, className: "coverBus", label: "Illustrated preview of the bus tour seat booking screen" },
  cafe: { Art: Cafe, className: "coverCafe", label: "Illustrated preview of the café live order board" },
  habit: { Art: Habit, className: "coverHabit", label: "Concept preview of the habit tracker on a phone" },
  school: { Art: School, className: "coverSchool", label: "Illustrated preview of the school website" },
  shop: { Art: Shop, className: "coverShop", label: "Illustrated preview of the Deverda store, with product bottles and a rising search line" },
};

export default function Cover({ kind }: { kind: Project["cover"] }) {
  const { Art, className, label } = COVERS[kind];
  return (
    <div className={`cover ${className}`} role="img" aria-label={label}>
      <Art />
    </div>
  );
}
