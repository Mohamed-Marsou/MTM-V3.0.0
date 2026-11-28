/** The words of the About page. */

/** Eight parts of the portrait, placed round the ring in percent of the stage. */
export const skills = [
  { id: "seo", label: "SEO", text: "Titles, sitemaps and structured data that search engines understand.", x: 50, y: 5, color: "#ff9e6b" },
  { id: "mobile", label: "Mobile friendly", text: "Layouts that start on the phone and grow from there.", x: 75, y: 25, color: "#9dacff" },
  { id: "dash", label: "Dashboards", text: "Custom dashboards, so owners run their business without touching code.", x: 91, y: 50, color: "#5fd6b6" },
  { id: "secure", label: "Security", text: "Sign-in, roles, two-step codes and checked input.", x: 75, y: 75, color: "#ff8fa3" },
  { id: "apps", label: "Apps", text: "Mobile and desktop apps, designed for the hands that use them.", x: 50, y: 95, color: "#ffd166" },
  { id: "code", label: "Any stack", text: "PHP, Laravel, .NET, Next.js and more: picked to fit the job.", x: 25, y: 75, color: "#7cc6ff" },
  { id: "shop", label: "E-commerce", text: "Stores on Shopify, WordPress or built to order.", x: 9, y: 50, color: "#c8f04b" },
  { id: "brand", label: "Branding", text: "Logos, identities and whole brands, made from the first sketch.", x: 25, y: 25, color: "#c99bff" },
] as const;

export const phases = [
  { moon: "m5", name: "New moon", title: "Listen first", text: "Your goal and your visitors decide the design, not trends." },
  { moon: "m6", name: "Crescent", title: "Show early", text: "Real screens in the first days, on phone and desktop." },
  { moon: "m7", name: "Half moon", title: "Build it properly", text: "Typed code, forms that keep your words, pages search engines understand." },
  { moon: "m9", name: "Full moon", title: "Stay after launch", text: "A handover you can follow, and help when you need it." },
] as const;

/** The families of the craft table, each with its colour. */
export const families = [
  { id: "code", label: "Code", color: "#7cc6ff" },
  { id: "stores", label: "Stores and content", color: "#c8f04b" },
  { id: "apps", label: "Apps", color: "#ffd166" },
  { id: "brand", label: "Brand and design", color: "#c99bff" },
  { id: "growth", label: "Growth and care", color: "#ff9e6b" },
] as const;

export type FamilyId = (typeof families)[number]["id"];

/** The drawing on a craft's tile, in components/pages/about/CraftIcon.tsx. */
export type CraftIconName =
  | "php"
  | "laravel"
  | "dotnet"
  | "next"
  | "react"
  | "typescript"
  | "sql"
  | "shopify"
  | "wordpress"
  | "commerce"
  | "mobile"
  | "desktop"
  | "dashboard"
  | "brand"
  | "logo"
  | "spark"
  | "layout"
  | "search"
  | "hosting"
  | "testing";

export interface Craft {
  icon: CraftIconName;
  name: string;
  /** A shorter name for the small tile. */
  short?: string;
  family: FamilyId;
  line: string;
}

export const crafts: Craft[] = [
  { icon: "php", name: "PHP", family: "code", line: "The workhorse behind a large part of the web." },
  { icon: "laravel", name: "Laravel", family: "code", line: "Back ends with accounts, bookings and admin areas." },
  { icon: "dotnet", name: ".NET", family: "code", line: "Solid services and business software." },
  { icon: "next", name: "Next.js", family: "code", line: "Fast sites and web apps that search engines can read." },
  { icon: "react", name: "React", family: "code", line: "Interfaces that stay quick as they grow." },
  { icon: "typescript", name: "TypeScript", family: "code", line: "Typed code that catches mistakes early." },
  { icon: "sql", name: "SQL", family: "code", line: "Data kept tidy, safe and easy to ask." },
  { icon: "shopify", name: "Shopify", family: "stores", line: "Stores that are ready to sell and simple to run." },
  { icon: "wordpress", name: "WordPress", family: "stores", line: "Sites the owner can write and update alone." },
  { icon: "commerce", name: "E-commerce", family: "stores", line: "Product pages, carts and checkout that feel easy." },
  { icon: "mobile", name: "Mobile development", short: "Mobile", family: "apps", line: "Apps designed for thumbs and small screens." },
  { icon: "desktop", name: "Desktop apps", short: "Desktop", family: "apps", line: "Tools that live on the computer people work at." },
  { icon: "dashboard", name: "Custom dashboards", short: "Dashboards", family: "apps", line: "One screen to run bookings, orders and content." },
  { icon: "brand", name: "Branding", family: "brand", line: "A voice, colours and type that belong together." },
  { icon: "logo", name: "Logo creation", short: "Logos", family: "brand", line: "A mark that still reads at the smallest size." },
  { icon: "spark", name: "Brand creation", short: "New brands", family: "brand", line: "From a name on paper to a brand people know." },
  { icon: "layout", name: "Interface design", short: "UI design", family: "brand", line: "Screens shown early, on phone and desktop." },
  { icon: "search", name: "SEO", family: "growth", line: "Pages that can be found by the people looking." },
  { icon: "hosting", name: "Hosting and care", short: "Hosting", family: "growth", line: "Kept online, updated and looked after." },
  { icon: "testing", name: "Testing", family: "growth", line: "Automated checks on what must not break." },
];

export const habit = {
  title: "A habit app built to still matter a year from now.",
  text: "Consistency over motivation: it looks at months and years, welcomes you back after a rough patch and never guilts you.",
  status: "In planning",
};
