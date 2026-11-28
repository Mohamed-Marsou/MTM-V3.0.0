import type { IconName } from "./icons";

export type CapabilityId = "seo" | "mobile" | "dashboard" | "secure" | "apps";

export interface Capability {
  id: CapabilityId;
  name: string;
  line: string;
  /** Class that sets the accent colour. */
  tone: "tEmber" | "tPeri" | "tMint" | "tRose" | "tGold";
  icon: IconName;
}

export const capabilities: Capability[] = [
  { id: "seo", name: "SEO", line: "Built so search engines can read it.", tone: "tEmber", icon: "seo" },
  { id: "mobile", name: "Mobile friendly", line: "Phones first, then every screen above.", tone: "tPeri", icon: "mobile" },
  { id: "dashboard", name: "Dashboards", line: "Run your business without touching code.", tone: "tMint", icon: "dashboard" },
  { id: "secure", name: "Secure apps", line: "Sign-ins, roles and checks from the start.", tone: "tRose", icon: "secure" },
  { id: "apps", name: "Mobile apps", line: "Product design for the small screen.", tone: "tGold", icon: "apps" },
];
