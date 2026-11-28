import AboutSection from "@/components/sections/about/AboutSection";
import BlogPreview from "@/components/sections/blog/BlogPreview";
import ContactSection from "@/components/sections/contact/ContactSection";
import Hero from "@/components/sections/Hero";
import Marquee from "@/components/sections/Marquee";
import Now from "@/components/sections/Now";
import Process from "@/components/sections/Process";
import Quotes from "@/components/sections/Quotes";
import Services from "@/components/sections/Services";
import WorkSection from "@/components/sections/work/WorkSection";
import { toCard } from "@/lib/blog";
import { getCaseStudies, getPosts, getProjects, getQuotes, getServices } from "@/lib/content/repository";
import "@/styles/pages/home.scss";

export default async function HomePage() {
  const [projects, studies, posts, services, quotes] = await Promise.all([
    getProjects(),
    getCaseStudies(),
    getPosts(),
    getServices(),
    getQuotes(),
  ]);

  return (
    <main id="main">
      <Hero />
      <Marquee />
      <AboutSection />
      <WorkSection projects={projects} studies={studies.map((study) => study.slug)} />
      <Quotes quotes={quotes} projects={projects} studies={studies.map((study) => study.slug)} />
      <Services services={services.services} />
      <Process stops={services.stops} />
      <BlogPreview posts={posts.map(toCard)} />
      <Now />
      <ContactSection />
    </main>
  );
}
