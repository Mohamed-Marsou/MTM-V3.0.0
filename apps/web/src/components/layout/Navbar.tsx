"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import MotionToggle from "@/components/theme/MotionToggle";
import ThemeToggle from "@/components/theme/ThemeToggle";
import Icon from "@/components/ui/Icon";
import { navLinks, pages } from "@/config/site";
import { samePath } from "@/lib/paths";
import Brand from "./Brand";
import LanguageSwitch, { LanguageOptions } from "./LanguageSwitch";
import SocialDock from "./SocialDock";

const DESKTOP = "(min-width: 60.0625em)";

export default function Navbar() {
  const pathname = usePathname();
  // Remembering which page the menu opened on closes it as soon as the page changes.
  const [openOn, setOpenOn] = useState<string | null>(null);
  const open = openOn === pathname;
  const menuButton = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const behind = document.querySelectorAll<HTMLElement>("main, footer");
    const desktop = window.matchMedia(DESKTOP);
    const close = () => setOpenOn(null);
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      close();
      menuButton.current?.focus();
    };
    document.documentElement.classList.add("menuOpen");
    behind.forEach((element) => (element.inert = true));
    window.addEventListener("keydown", onKey);
    desktop.addEventListener("change", close);
    return () => {
      document.documentElement.classList.remove("menuOpen");
      behind.forEach((element) => (element.inert = false));
      window.removeEventListener("keydown", onKey);
      desktop.removeEventListener("change", close);
    };
  }, [open]);

  const close = () => setOpenOn(null);

  return (
    <>
      {open && <button type="button" className="menuScrim" aria-label="Close menu" tabIndex={-1} onClick={close} />}
      <header className="navbar wrap">
        <nav className="pill" aria-label="Main">
          <Brand onClick={close} />
          <div className="links">
            {navLinks.map((link) => (
              <Link key={link.href} href={link.href} aria-current={samePath(pathname, link.href) ? "page" : undefined}>
                {link.label}
              </Link>
            ))}
          </div>
          <div className="navEnd">
            <LanguageSwitch />
            <MotionToggle />
            <ThemeToggle />
            <Link className="btn navCta" href={pages.contact.href} data-magnetic>
              Contact me
            </Link>
            <button
              ref={menuButton}
              type="button"
              className="round menuBtn"
              aria-label={open ? "Close menu" : "Open menu"}
              aria-expanded={open}
              aria-controls={open ? "site-menu" : undefined}
              onClick={() => setOpenOn(open ? null : pathname)}
            >
              <span className="burger" aria-hidden="true">
                <i />
                <i />
              </span>
            </button>
          </div>
        </nav>
        {open && (
          <div className="menuPanel" id="site-menu">
            <nav aria-label="Menu">
              <ul>
                {[...navLinks, pages.contact].map((link, index) => (
                  <li key={link.href} style={{ "--i": index } as CSSProperties}>
                    <Link href={link.href} aria-current={samePath(pathname, link.href) ? "page" : undefined} onClick={close}>
                      {link.label}
                      <Icon name="arrowOut" size={20} strokeWidth={1.6} />
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
            {/* The footer's profiles, with the same animations. */}
            <div className="menuSocial">
              <p>Find me</p>
              <SocialDock />
            </div>
            <div className="menuLang">
              <p>Language</p>
              <LanguageOptions />
            </div>
          </div>
        )}
      </header>
    </>
  );
}
