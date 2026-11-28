import type { Project } from "@mtm/shared";
import MoreLink from "@/components/ui/MoreLink";
import SectionHead from "@/components/ui/SectionHead";
import { pages } from "@/config/site";
import { countWord } from "@/lib/format";
import ProjectStack from "./ProjectStack";

export default function WorkSection({ projects, studies }: { projects: Project[]; studies: string[] }) {
  return (
    <section id="work" className="block wrap">
      <SectionHead
        kicker="Selected work"
        title={
          <>
            Made to <em>be used.</em>
          </>
        }
        lead={`${countWord(projects.length)} projects, each with its own character. Scroll and they stack.`}
      />
      <ProjectStack projects={projects} studies={studies} />
      <MoreLink href={pages.work.href}>All projects</MoreLink>
    </section>
  );
}
