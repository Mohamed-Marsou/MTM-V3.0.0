import ContactStudio from "./ContactStudio";

/** The letter studio at the end of the home page. */
export default function ContactSection() {
  return (
    <section id="contact" className="block wrap">
      <div className="cHead reveal">
        <p className="kicker">Contact me</p>
        <h2 className="disp talk">
          Let&apos;s make it <em>glow.</em>
        </h2>
        <p className="lead">Pick what you need and watch your message write itself.</p>
      </div>
      <ContactStudio className="reveal" />
    </section>
  );
}
