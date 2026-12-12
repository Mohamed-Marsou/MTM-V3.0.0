import type { CaseStudy, Project } from "@mtm/shared";
import Link from "next/link";
import Cover from "@/components/sections/work/covers";
import Photo from "@/components/ui/Photo";
import { caseStudyHref } from "@/config/site";

/** Every project that has a story, each opening its own page. */
export default function ProjectFiles({ projects, studies }: { projects: Project[]; studies: CaseStudy[] }) {
  return (
    <section className="block wrap" id="projects" aria-labelledby="files-title">
      <div className="head reveal">
        <div>
          <p className="kicker">Case studies</p>
          <h2 className="disp h2" id="files-title">
            Step inside <em>each one.</em>
          </h2>
        </div>
        <p className="lead">The problem, the build and the screens, each told in the project&apos;s own colours.</p>
      </div>
      <ul className="wkFiles">
        {projects.map((project) => {
          const study = studies.find((item) => item.slug === project.slug);
          if (!study) return null;
          const picture = study.cover ?? study.screens.items.find((screen) => /home/i.test(screen.image.src))?.image; // by file name: the label changes with the language
          return (
            <li key={project.slug} className={`wkFile reveal file-${study.skin}`}>
              <div className="wkFileArt" aria-hidden="true">
                {picture ? <Photo picture={picture} sizes="(max-width: 700px) 100vw, 560px" /> : <Cover kind={project.cover} />}
              </div>
              <div className="wkFileText">
                <p className="wkFileStatus">{project.status}</p>
                <h3 className="disp">
                  <Link className="wkFileLink" href={caseStudyHref(project.slug)} data-cursor-kind="view">
                    {project.title}
                  </Link>
                </h3>
                <p>{project.summary}</p>
                <div className="wkFileActions">
                  <span aria-hidden="true">Read the story →</span>
                  {project.url && (
                    <a href={project.url} target="_blank" rel="noopener noreferrer">
                      {new URL(project.url).host} <span aria-hidden="true">↗</span>
                      <span className="visually-hidden"> (opens in a new tab)</span>
                    </a>
                  )}
                </div>
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
