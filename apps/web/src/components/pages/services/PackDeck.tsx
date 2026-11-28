"use client";

import type { Service, ServicesContent } from "@mtm/shared";
import type { ContactNeed } from "@mtm/shared/contact-fields";
import Link from "next/link";
import { useState, useSyncExternalStore } from "react";
import Icon from "@/components/ui/Icon";
import { pages } from "@/config/site";
import { serviceAnchor } from "@/lib/anchors";
import { joinWords } from "@/lib/format";
import { contactLinkFor, matchingServices } from "@/lib/services";
import ServiceArt from "./ServiceArt";

function subscribeHash(onChange: () => void) {
  window.addEventListener("hashchange", onChange);
  window.addEventListener("popstate", onChange);
  return () => {
    window.removeEventListener("hashchange", onChange);
    window.removeEventListener("popstate", onChange);
  };
}

interface PackDeckProps {
  packs: Service[];
  goals: ServicesContent["goals"];
}

/**
 * The four packs. A visitor can pick what they are after, and the packs that help
 * light up. Wide screens show all four; phones show one at a time, so nothing is
 * crowded.
 */
export default function PackDeck({ packs, goals }: PackDeckProps) {
  const [picked, setPicked] = useState<ContactNeed[]>([]);
  /** The pack chosen on a phone, and the address it was chosen at. */
  const [tab, setTab] = useState<{ id: string; hash: string } | null>(null);
  const hash = useSyncExternalStore(
    subscribeHash,
    () => window.location.hash,
    () => "",
  );
  const matches = matchingServices(packs, picked);
  const phrases = goals.filter((goal) => picked.includes(goal.id)).map((goal) => goal.phrase);

  // A link such as /services/#service-commerce opens that pack.
  const linked = packs.find((pack) => `#${serviceAnchor(pack.id)}` === hash)?.id;
  const shown = (tab && tab.hash === hash ? tab.id : linked) ?? packs.find((pack) => pack.featured)?.id ?? packs[0].id;
  const show = (id: string) => setTab({ id, hash });

  const toggle = (id: ContactNeed) => {
    const next = picked.includes(id) ? picked.filter((item) => item !== id) : [...picked, id];
    setPicked(next);
    // On a phone, turn to a pack that helps.
    const helpful = matchingServices(packs, next);
    if (helpful.length && !helpful.includes(shown)) show(helpful[0]);
  };

  return (
    <>
      <div className="svGoals" role="group" aria-label="Your goals">
        {goals.map((goal) => (
          <button key={goal.id} type="button" className="svGoal" aria-pressed={picked.includes(goal.id)} onClick={() => toggle(goal.id)}>
            <Icon name={goal.icon} size={22} strokeWidth={1.7} />
            {goal.label}
          </button>
        ))}
      </div>

      <div className="packTabs" role="group" aria-label="Choose a pack">
        {packs.map((pack) => (
          <button
            key={pack.id}
            type="button"
            className={matches.includes(pack.id) ? "match" : undefined}
            aria-pressed={pack.id === shown}
            onClick={() => show(pack.id)}
          >
            {pack.pack}
          </button>
        ))}
      </div>

      <ul className={picked.length ? "packs picking" : "packs"}>
        {packs.map((pack, index) => (
          <li
            key={pack.id}
            id={serviceAnchor(pack.id)}
            className={`packCard panel${pack.id === shown ? " shown" : ""}${matches.includes(pack.id) ? " match" : ""}${pack.featured ? " featured" : ""}`}
          >
            <ServiceArt art={pack.art} />
            <div className="packText">
              <p className="packName">
                <span>Pack {String(index + 1).padStart(2, "0")}</span>
                <b>{pack.pack}</b>
                {pack.featured && <em className="packBadge">Most used</em>}
              </p>
              <h3 className="disp">{pack.title}</h3>
              <p className="packLead">{pack.text}</p>
              <ul>
                {pack.deliverables.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
              <p className="packFit">
                <b>Good fit for</b> {pack.fit}
              </p>
              <Link className={pack.featured ? "btn" : "btn ghost"} href={contactLinkFor(pages.contact.href, pack.goals.slice(0, 1))}>
                {pack.cta} <span aria-hidden="true">→</span>
              </Link>
            </div>
          </li>
        ))}
      </ul>

      {picked.length > 0 && (
        <div className="svBar">
          <p aria-live="polite">
            <b>
              {matches.length} of {packs.length} packs help
            </b>{" "}
            with {joinWords(phrases)}.
          </p>
          <Link className="btn compact" href={contactLinkFor(pages.contact.href, picked)}>
            Get my free design <span aria-hidden="true">→</span>
          </Link>
        </div>
      )}
    </>
  );
}
