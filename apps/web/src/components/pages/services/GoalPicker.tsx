"use client";

import type { ContactNeed } from "@mtm/shared/contact-fields";
import type { ServicesContent } from "@mtm/shared";
import Link from "next/link";
import { useState } from "react";
import Icon from "@/components/ui/Icon";
import { pages } from "@/config/site";
import { serviceAnchor } from "@/lib/anchors";
import { joinWords } from "@/lib/format";
import { contactLinkFor, matchingServices } from "@/lib/services";
import ServiceArt from "./ServiceArt";

interface GoalPickerProps {
  goals: ServicesContent["goals"];
  services: ServicesContent["services"];
}

/** Pick what you are after; the services that help light up, and the choice travels to the contact letter. */
export default function GoalPicker({ goals, services }: GoalPickerProps) {
  const [picked, setPicked] = useState<ContactNeed[]>([]);
  const matches = matchingServices(services, picked);
  const phrases = goals.filter((goal) => picked.includes(goal.id)).map((goal) => goal.phrase);

  const toggle = (id: ContactNeed) =>
    setPicked((current) => (current.includes(id) ? current.filter((item) => item !== id) : [...current, id]));

  return (
    <>
      <div className="svGoals" role="group" aria-label="Your goals">
        {goals.map((goal) => (
          <button key={goal.id} type="button" className="svGoal reveal" aria-pressed={picked.includes(goal.id)} onClick={() => toggle(goal.id)}>
            <Icon name={goal.icon} size={26} strokeWidth={1.7} />
            {goal.label}
          </button>
        ))}
      </div>

      <div className={picked.length ? "svList picking" : "svList"}>
        {services.map((service, index) => (
          <article
            key={service.id}
            id={serviceAnchor(service.id)}
            className={`svRow reveal${matches.includes(service.id) ? " match" : ""}`}
          >
            <div className="svCard panel">
              <div className="svText">
                <span className="svNo" aria-hidden="true">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <h3 className="disp">{service.title}</h3>
                <p>{service.text}</p>
                <ul>
                  {service.deliverables.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </div>
              <ServiceArt art={service.art} />
            </div>
          </article>
        ))}

        {picked.length > 0 && (
          <div className="svBar">
            <p aria-live="polite">
              <b>
                {matches.length} of {services.length} parts help
              </b>{" "}
              with {joinWords(phrases)}.
            </p>
            <Link className="btn compact" href={contactLinkFor(pages.contact.href, picked)}>
              Send this to MTM <span aria-hidden="true">→</span>
            </Link>
          </div>
        )}
      </div>
    </>
  );
}
