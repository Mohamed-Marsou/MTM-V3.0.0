import Link from "next/link";
import PrintButton from "@/components/pages/cv/PrintButton";
import Icon from "@/components/ui/Icon";
import JsonLd from "@/components/ui/JsonLd";
import Stars from "@/components/ui/Stars";
import { contactConfig, cvFile, pages, site } from "@/config/site";
import { crafts, families } from "@/content/about";
import { contactChannels } from "@/lib/contact/channels";
import { getCv, getProjects } from "@/lib/content/repository";
import { breadcrumbs, pageMetadata } from "@/lib/seo";
import "@/styles/pages/cv.scss";

export const metadata = pageMetadata({
  title: pages.cv.label,
  description: `The CV of ${site.fullName}, designer and developer in ${site.location}: profile, selected work and skills, to read, print or download.`,
  path: pages.cv.href,
  image: "cv",
});

export default async function CvPage() {
  const [cv, projects] = await Promise.all([getCv(), getProjects()]);
  const channels = contactChannels(contactConfig);

  return (
    <main id="main" className="cvPage">
      <JsonLd data={breadcrumbs([{ name: pages.cv.label, path: pages.cv.href }])} />

      <section className="pageHero cvHero wrap">
        <Stars count={40} />
        <div className="intro">
          <p className="kicker fade f1">Curriculum vitae</p>
          <h1 className="disp pageTitle fade">
            The short <em>version.</em>
          </h1>
          <p className="lead fade f2">Who I am, what I&apos;ve built and the tools I use, on one page you can keep.</p>
          <div className="actions fade f3">
            {cvFile.href ? (
              <a className="btn" href={cvFile.href} download={cvFile.downloadName} data-magnetic>
                <Icon name="download" />
                Download the PDF
              </a>
            ) : (
              <p className="noteTag">The PDF is coming soon</p>
            )}
            <PrintButton />
          </div>
        </div>
        {/* A sheet of paper, floating like the letter on the contact page. */}
        <div className="cvArt fade f2" aria-hidden="true">
          <span className="cvHalo" />
          <div className="cvPaper">
            <b className="disp">CV</b>
            <i />
            <i />
            <i />
            <i />
            <i />
          </div>
        </div>
      </section>

      <article className="block wrap" aria-labelledby="cv-name">
        <div className="cvSheet panel">
          <header className="cvHead">
            <div>
              <h2 className="disp" id="cv-name">
                {site.fullName}
              </h2>
              <p>
                {site.jobTitle} · {site.location}
              </p>
            </div>
            <ul>
              {channels.map((channel) => (
                <li key={channel.id}>
                  <span>{channel.label}</span>
                  <a href={channel.href} rel="me noopener noreferrer">
                    {channel.value}
                  </a>
                </li>
              ))}
            </ul>
          </header>

          <section className="cvPart reveal" aria-labelledby="cv-profile">
            <h3 id="cv-profile">Profile</h3>
            <p>{cv.summary}</p>
          </section>

          {cv.experience.length > 0 && (
            <section className="cvPart reveal" aria-labelledby="cv-experience">
              <h3 id="cv-experience">Experience</h3>
              <ul className="cvList">
                {cv.experience.map((item) => (
                  <li key={`${item.title}-${item.period}`}>
                    <h4 className="disp">{item.title}</h4>
                    <p className="cvWhen">
                      {item.place} · {item.period}
                    </p>
                    {item.points.length > 0 && (
                      <ul className="cvPoints">
                        {item.points.map((point) => (
                          <li key={point}>{point}</li>
                        ))}
                      </ul>
                    )}
                  </li>
                ))}
              </ul>
            </section>
          )}

          <section className="cvPart reveal" aria-labelledby="cv-work">
            <h3 id="cv-work">Selected work</h3>
            <ul className="cvList">
              {projects.map((project) => (
                <li key={project.slug}>
                  <h4 className="disp">{project.title}</h4>
                  <p className="cvWhen">
                    {project.ledger.builtWith} · {project.ledger.status}
                  </p>
                  <p>{project.ledger.what}</p>
                </li>
              ))}
            </ul>
          </section>

          <section className="cvPart reveal" aria-labelledby="cv-skills">
            <h3 id="cv-skills">Skills</h3>
            <dl className="cvSkills">
              {families.map((family) => (
                <div key={family.id}>
                  <dt>{family.label}</dt>
                  <dd>
                    {crafts
                      .filter((craft) => craft.family === family.id)
                      .map((craft) => craft.name)
                      .join(", ")}
                  </dd>
                </div>
              ))}
            </dl>
          </section>

          {cv.education.length > 0 && (
            <section className="cvPart reveal" aria-labelledby="cv-education">
              <h3 id="cv-education">Education</h3>
              <ul className="cvList">
                {cv.education.map((item) => (
                  <li key={`${item.title}-${item.period}`}>
                    <h4 className="disp">{item.title}</h4>
                    <p className="cvWhen">
                      {item.place} · {item.period}
                    </p>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {cv.languages.length > 0 && (
            <section className="cvPart reveal" aria-labelledby="cv-languages">
              <h3 id="cv-languages">Languages</h3>
              <ul className="tags">
                {cv.languages.map((language) => (
                  <li key={language.name}>
                    <span>
                      {language.name}: {language.level}
                    </span>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>
        <div className="moreRow reveal">
          <Link className="btn ghost" href={pages.contact.href} data-magnetic>
            Talk to me <span aria-hidden="true">→</span>
          </Link>
        </div>
      </article>
    </main>
  );
}
