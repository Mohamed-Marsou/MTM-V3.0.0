/** The words of the About page. */

/** Eight parts of the portrait, placed round the ring in percent of the stage. */
export const skills = [
  { id: "seo", label: "SEO", text: "Titles, sitemaps and structured data that search engines understand.", x: 50, y: 5 },
  { id: "mobile", label: "Mobile friendly", text: "Layouts that start on the phone and grow from there.", x: 75, y: 25 },
  { id: "dash", label: "Dashboards", text: "Owners run their business without touching code.", x: 91, y: 50 },
  { id: "secure", label: "Security", text: "Sign-in, roles, two-step codes and checked input.", x: 75, y: 75 },
  { id: "apps", label: "Mobile apps", text: "Product design for thumbs, flows and small screens.", x: 50, y: 95 },
  { id: "front", label: "Next.js", text: "Fast pages built with React and TypeScript.", x: 25, y: 75 },
  { id: "back", label: "Back ends", text: "Express and Prisma behind bookings, orders and content.", x: 9, y: 50 },
  { id: "test", label: "Testing", text: "Automated checks for everything that must not break.", x: 25, y: 25 },
] as const;

export const phases = [
  { moon: "m5", name: "New moon", title: "Listen first", text: "Your goal and your visitors decide the design, not trends." },
  { moon: "m6", name: "Crescent", title: "Show early", text: "Real screens in the first days, on phone and desktop." },
  { moon: "m7", name: "Half moon", title: "Build it properly", text: "Typed code, forms that keep your words, pages search engines understand." },
  { moon: "m9", name: "Full moon", title: "Stay after launch", text: "A handover you can follow, and help when you need it." },
] as const;

/** Tools as constellations: where each star sits, in percent of its sky. */
export const constellations = [
  { title: "Design", stars: [["Figma", 24, 68], ["Design systems", 50, 28], ["Motion", 76, 60]] },
  { title: "Front end", stars: [["Next.js", 22, 30], ["React", 40, 70], ["TypeScript", 64, 24], ["SCSS", 78, 66]] },
  { title: "Back end", stars: [["Express", 24, 38], ["Prisma", 52, 72], ["SQL", 76, 30]] },
  { title: "Quality", stars: [["Playwright", 24, 62], ["Vitest", 50, 26], ["Accessibility", 74, 64]] },
] as const;

export const habit = {
  title: "A habit app built to still matter a year from now.",
  text: "Consistency over motivation: it looks at months and years, welcomes you back after a rough patch and never guilts you.",
  status: "In planning",
};
