import type { Project } from "@mtm/shared";
import Link from "next/link";
import type { CSSProperties } from "react";
import { caseStudyHref, pages } from "@/config/site";
import { projectAnchor } from "@/lib/anchors";
import Cover from "./covers";

/** Project cards that stack on top of each other as you scroll. */
export default function ProjectStack({ projects, studies }: { projects: Project[]; studies: string[] }) {
  return (
    <div className="stack">
      {projects.map((project, index) => {
        const hasStudy = studies.includes(project.slug);
        return (
          <article
            key={project.slug}
            id={projectAnchor(project.slug)}
            className="card"
            style={{ "--stack": index } as CSSProperties}
            data-tilt
            data-cursor-kind="view"
          >
            <div className="info">
              <div>
                <span className="status">
                  <i />
                  {project.status}
                </span>
                <h3 className="disp pname">{project.title}</h3>
                <p>{project.summary}</p>
                <div className="tags">
                  {project.tags.map((tag) => (
                    <span key={tag}>{tag}</span>
                  ))}
                </div>
              </div>
              <Link className="more" href={hasStudy ? caseStudyHref(project.slug) : (project.url ?? pages.contact.href)}>
                {hasStudy ? "Read the case study" : "Ask about this project"} <span aria-hidden="true">→</span>
              </Link>
            </div>
            <Cover kind={project.cover} />
          </article>
        );
      })}
    </div>
  );
}
