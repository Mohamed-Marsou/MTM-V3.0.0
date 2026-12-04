import type { IconName } from "./icons";

export type CapabilityId = "seo" | "apps" | "dashboard" | "mobile" | "automation";

export interface Capability {
  id: CapabilityId;
  name: string;
  line: string;
  /** Class that sets the accent colour. */
  tone: "tEmber" | "tPeri" | "tMint" | "tRose" | "tGold";
  icon: IconName;
}

export const capabilities: Capability[] = [
  { id: "seo", name: "SEO", line: "Pages search engines can read and people want to open.", tone: "tEmber", icon: "seo" },
  { id: "apps", name: "Secure mobile apps", line: "Safe sign-in and protected data, on a screen that fits your hand.", tone: "tRose", icon: "secure" },
  { id: "dashboard", name: "Custom dashboards", line: "The numbers and controls you need, without the clutter.", tone: "tMint", icon: "dashboard" },
  { id: "mobile", name: "Mobile friendly", line: "Designed for phones first, then every larger screen.", tone: "tPeri", icon: "mobile" },
  { id: "automation", name: "Automations", line: "Repetitive work that runs on its own.", tone: "tGold", icon: "check" },
];
