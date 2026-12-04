/** The words of the About page. */

/** The five parts of the portrait, placed round the ring in percent of the stage. */
export const skills = [
  { id: "seo", label: "SEO", text: "Pages search engines can read and people want to open.", x: 50, y: 5, color: "#ff9e6b" },
  { id: "apps", label: "Secure mobile apps", text: "Safe sign-in and protected data, on a screen that fits your hand.", x: 91, y: 36, color: "#ff8fa3" },
  { id: "dash", label: "Custom dashboards", text: "The numbers and controls you need, without the clutter.", x: 75, y: 90, color: "#5fd6b6" },
  { id: "mobile", label: "Mobile friendly", text: "Designed for phones first, then every larger screen.", x: 25, y: 90, color: "#9dacff" },
  { id: "automation", label: "Automations", text: "Repetitive work that runs on its own.", x: 9, y: 36, color: "#ffd166" },
] as const;

export const phases = [
  { moon: "m5", name: "New moon", title: "Listen first", text: "Your goal and your visitors decide the design, not trends." },
  { moon: "m6", name: "Crescent", title: "Show early", text: "Real screens in the first days, on phone and desktop." },
  { moon: "m7", name: "Half moon", title: "Build it properly", text: "Careful work, forms that keep your words, pages search engines understand." },
  { moon: "m9", name: "Full moon", title: "Stay after launch", text: "A handover you can follow, and help when you need it." },
] as const;

export const habit = {
  title: "A habit app built to still matter a year from now.",
  text: "Consistency over motivation: it looks at months and years, welcomes you back after a rough patch and never guilts you.",
  status: "In planning",
};
