"use client";

import type { Project } from "@mtm/shared";
import Link from "next/link";
import { useState, useSyncExternalStore, type CSSProperties } from "react";
import Cover from "@/components/sections/work/covers";
import Logo from "@/components/ui/Logo";
import { useEclipse } from "@/components/ui/useEclipse";
import { caseStudyHref, pages } from "@/config/site";
import { projectAnchor } from "@/lib/anchors";
import { planetPlace } from "@/lib/work";

const FILTERS = [
  { id: "all", label: "All" },
  { id: "website", label: "Websites" },
  { id: "booking", label: "Booking" },
  { id: "shop", label: "Shops" },
  { id: "app", label: "Apps" },
] as const;

type Filter = (typeof FILTERS)[number]["id"];

const PLANET_COLOR: Record<Project["cover"], string> = { agency: "pAltio", booking: "pBus", cafe: "pCafe", habit: "pHabit", shop: "pShop", school: "pSchool" };

function subscribeHash(onChange: () => void) {
  window.addEventListener("hashchange", onChange);
  window.addEventListener("popstate", onChange);
  return () => {
    window.removeEventListener("hashchange", onChange);
    window.removeEventListener("popstate", onChange);
  };
}

interface WorkExplorerProps {
  projects: Project[];
  /** Slugs of projects that have a case study. */
  studies: string[];
}

/** The projects as planets round the logo, or as a list. Phones always get the list. */
export default function WorkExplorer({ projects, studies }: WorkExplorerProps) {
  const [filter, setFilter] = useState<Filter>("all");
  const [view, setView] = useState<"orbit" | "list">("orbit");
  const [picked, setPicked] = useState<string | null>(null);
  const hash = useSyncExternalStore(
    subscribeHash,
    () => window.location.hash,
    () => "",
  );
  const { mark, play } = useEclipse();
  const eclipse = () => play(() => undefined);

  const fits = (project: Project) => filter === "all" || project.kinds.includes(filter);
  const shown = projects.filter(fits);
  // A link such as /work/#project-halfway arrives with that planet picked.
  const linked = projects.find((project) => `#${projectAnchor(project.slug)}` === hash)?.slug;
  const current =
    shown.find((project) => project.slug === (picked ?? linked)) ?? shown[0] ?? projects[0];
  const hasStudy = (project: Project) => studies.includes(project.slug);
  const linkFor = (project: Project) => (hasStudy(project) ? caseStudyHref(project.slug) : (project.url ?? pages.contact.href));

  return (
    <>
      <div className="workTools fade f3">
        <div className="seg" role="group" aria-label="Filter by kind">
          {FILTERS.map((item) => (
            <button key={item.id} type="button" aria-pressed={filter === item.id} onClick={() => setFilter(item.id)}>
              {item.label}
            </button>
          ))}
        </div>
        <div className="seg viewToggle" role="group" aria-label="View">
          <button type="button" aria-pressed={view === "orbit"} onClick={() => setView("orbit")}>
            Orbit
          </button>
          <button type="button" aria-pressed={view === "list"} onClick={() => setView("list")}>
            List
          </button>
        </div>
      </div>

      <div className="workArea" data-view={view}>
        <p className="visually-hidden" aria-live="polite">
          {shown.length} of {projects.length} projects shown
        </p>

        <div className="system enter">
          <div className="solar">
            <span className="orbitLine l1" aria-hidden="true" />
            <span className="orbitLine l2" aria-hidden="true" />
            <span className="orbitLine l3" aria-hidden="true" />
            <span className="orbitLine l4" aria-hidden="true" />
            <div className="sunCore" data-cursor-kind="quiet" onPointerEnter={eclipse} onClick={eclipse}>
              <Logo ref={mark} />
            </div>
            {projects.map((project, index) => {
              const place = planetPlace(index);
              const visible = fits(project);
              const selected = current.slug === project.slug;
              return (
                <Link
                  key={project.slug}
                  href={linkFor(project)}
                  data-cursor-kind="view"
                  className={`planet ${PLANET_COLOR[project.cover]}${selected ? " on" : ""}${visible ? "" : " off"}`}
                  style={{ left: `${place.x}%`, top: `${place.y}%` } as CSSProperties}
                  aria-disabled={!visible || undefined}
                  tabIndex={visible ? undefined : -1}
                  onFocus={() => setPicked(project.slug)}
                  onPointerEnter={(event) => {
                    if (event.pointerType === "mouse" && visible) setPicked(project.slug);
                  }}
                >
                  <span className="disc" aria-hidden="true" />
                  <span className="pName">{project.shortTitle}</span>
                  {project.badge && <span className={`pBadge ${project.badge === "Incoming" ? "coming" : ""}`}>{project.badge}</span>}
                </Link>
              );
            })}
          </div>
          <article className="planetCard panel" aria-live="polite">
            <div key={current.slug} className="planetArt">
              <Cover kind={current.cover} />
            </div>
            <div className="planetText">
              <span className="status">
                <i />
                {current.status}
              </span>
              <h2 className="disp">{current.title}</h2>
              <p>{current.summary}</p>
              <div className="tags">
                {current.tags.map((tag) => (
                  <span key={tag}>{tag}</span>
                ))}
              </div>
              <Link className="btn compact" href={linkFor(current)}>
                {hasStudy(current) ? "Open the case study" : current.url ? "Open the live demo" : "Ask about this project"} <span aria-hidden="true">→</span>
              </Link>
              {current.url && (
                <a className="visitLive" href={current.url} target="_blank" rel="noopener noreferrer">
                  Visit site <span aria-hidden="true">↗</span>
                  <span className="visually-hidden"> (opens in a new tab)</span>
                </a>
              )}
            </div>
          </article>
        </div>

        <div className="ledger">
          <div className="ledgerHead" aria-hidden="true">
            <span>Project</span>
            <span>What it does</span>
            <span>Type</span>
            <span>Status</span>
          </div>
          <ul>
            {shown.map((project) => (
              <li key={project.slug} id={projectAnchor(project.slug)}>
                <Link className="ledgerRow reveal" href={linkFor(project)} data-cursor-kind="view">
                  <span className="lName">
                    <span className={`mini ${PLANET_COLOR[project.cover]}`} aria-hidden="true" />
                    <b className="disp">{project.title}</b>
                    {project.badge && <span className={`pBadge ${project.badge === "Incoming" ? "coming" : ""}`}>{project.badge}</span>}
                  </span>
                  <span>{project.ledger.what}</span>
                  <span>{project.ledger.builtWith}</span>
                  <span className="lStatus">{project.ledger.status}</span>
                  <span className="lAction">{hasStudy(project) ? "Read the case study" : project.url ? "Open the live demo" : "Ask about this project"} →</span>
                </Link>
              </li>
            ))}
          </ul>
          {shown.length === 0 && (
            <div className="empty">
              <p className="disp">Nothing in this orbit yet.</p>
              <button type="button" className="btn ghost" onClick={() => setFilter("all")}>
                Show every project
              </button>
            </div>
          )}
        </div>
      </div>
    </>
  );
}
