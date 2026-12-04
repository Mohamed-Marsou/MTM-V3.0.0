import AboutSection from "@/components/sections/about/AboutSection";
import BlogPreview from "@/components/sections/blog/BlogPreview";
import ContactSection from "@/components/sections/contact/ContactSection";
import Hero from "@/components/sections/Hero";
import Marquee from "@/components/sections/Marquee";
import Process from "@/components/sections/Process";
import Quotes from "@/components/sections/Quotes";
import Services from "@/components/sections/Services";
import WorkSection from "@/components/sections/work/WorkSection";
import { toCard } from "@/lib/blog";
import { getCaseStudies, getPosts, getProjects, getQuotes } from "@/lib/content/repository";
import "@/styles/pages/home.scss";

/** The projects shown on the home page, in this order; the rest are one click away. */
const FEATURED = ["theo-hartley-bus-tours", "halfway", "habit-tracker"];

export default async function HomePage() {
  const [projects, studies, posts, quotes] = await Promise.all([
    getProjects(),
    getCaseStudies(),
    getPosts(),
    getQuotes(),
  ]);

  return (
    <main id="main">
      <Hero />
      <Marquee />
      <AboutSection />
      <WorkSection projects={FEATURED.flatMap((slug) => projects.filter((project) => project.slug === slug))} studies={studies.map((study) => study.slug)} />
      <Quotes quotes={quotes} projects={projects} />
      <Services />
      <Process />
      <BlogPreview posts={posts.map(toCard)} />
      <ContactSection />
    </main>
  );
}
