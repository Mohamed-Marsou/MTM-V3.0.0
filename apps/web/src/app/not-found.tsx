import type { Metadata } from "next";
import Link from "next/link";
import LostMark from "@/components/pages/not-found/LostMark";
import Stars from "@/components/ui/Stars";
import { navLinks, pages } from "@/config/site";
import "@/styles/pages/not-found.scss";

export const metadata: Metadata = {
  title: "Page not found",
  description: "This page does not exist. Find your way back to the home page or one of the other pages.",
  robots: { index: false, follow: true },
};

export default function NotFound() {
  return (
    <main id="main">
      <section className="nfSky wrap">
        <Stars count={70} />
        <p className="kicker fade f1">Error 404</p>

        <div className="nfNumber fade" aria-hidden="true">
          <span className="disp">4</span>
          <LostMark />
          <span className="disp">4</span>
        </div>

        <h1 className="disp h2 fade f2">
          Nothing in this <em>part of the sky.</em>
        </h1>
        <p className="lead fade f2">The page may have moved, or the link has a typo. Pick a nearby star.</p>

        <div className="nfActions fade f3">
          <Link className="btn" href="/" data-magnetic>
            Back to the home page
          </Link>
        </div>

        <nav className="nfStars fade f3" aria-label="Other places">
          {[...navLinks, pages.contact].map((link) => (
            <Link key={link.href} href={link.href}>
              <i aria-hidden="true" />
              {link.label}
            </Link>
          ))}
        </nav>
      </section>
    </main>
  );
}
