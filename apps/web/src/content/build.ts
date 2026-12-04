/** What I build, and how. Used by the home, About, "What I build" and CV pages. */
import type { IconName } from "./icons";

export const projectTypes: { name: string; text: string; icon: IconName; tone: string }[] = [
  { name: "Websites", text: "Fast, clear and easy to find.", icon: "website", tone: "tEmber" },
  { name: "Mobile apps", text: "Made for thumbs, with data kept safe.", icon: "mobile", tone: "tPeri" },
  { name: "Desktop apps", text: "Tools that live on the computer people work at.", icon: "code", tone: "tGold" },
  { name: "Custom dashboards", text: "One screen to see and run what matters.", icon: "dashboard", tone: "tMint" },
  { name: "Online stores", text: "Browsing and checkout that feel easy.", icon: "booking", tone: "tRose" },
  { name: "Automations", text: "Repetitive work that runs on its own.", icon: "check", tone: "tPeri" },
  { name: "SEO improvements", text: "Help search engines understand your pages.", icon: "seo", tone: "tEmber" },
];

export const buildCopy = {
  title: { text: "Many shapes.", accent: "One standard." },
  lead: "Whatever the project needs to be, I care about it the same way.",
};

export const steps = [
  { title: "Talk", text: "What you want to build, who it is for and what it has to do." },
  { title: "Design", text: "You see real screens early, on phone and desktop." },
  { title: "Build", text: "I build it, and you try it as it grows." },
  { title: "Launch", text: "It goes live, and I check that it works as it should." },
];
