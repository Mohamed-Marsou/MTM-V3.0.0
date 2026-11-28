const ITEMS = ["Web design", "SEO", "Mobile friendly", "Dashboards", "Secure apps", "Mobile apps"];

function Row({ hidden }: { hidden?: boolean }) {
  return (
    <div className="set disp" aria-hidden={hidden || undefined}>
      {ITEMS.map((item, index) => (
        <span key={item} style={{ display: "contents" }}>
          <span>{index % 2 ? <em>{item}</em> : item}</span>
          <i />
        </span>
      ))}
    </div>
  );
}

/** The second row is a copy that makes the loop seamless. */
export default function Marquee() {
  return (
    <div className="marquee">
      <div className="track">
        <Row />
        <Row hidden />
      </div>
    </div>
  );
}
