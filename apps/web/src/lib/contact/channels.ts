/** The ways to reach MTM. Nothing is linked that is not set up. */
export type ChannelId = "email" | "whatsapp" | "github" | "linkedin";

export interface Channel {
  id: ChannelId;
  label: string;
  /** What the visitor reads. */
  value: string;
  href: string;
}

export interface ChannelConfig {
  email: string;
  whatsapp: string;
  github: string;
  linkedin: string;
}

const shortUrl = (url: string) => url.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "");

/** "212772692178" reads as "+212 772 692 178"; other numbers keep their digits. */
export function formatPhone(digits: string): string {
  const morocco = /^212(\d{3})(\d{3})(\d{3})$/.exec(digits);
  return morocco ? `+212 ${morocco[1]} ${morocco[2]} ${morocco[3]}` : `+${digits}`;
}

export const whatsappAddress = (digits: string) => `https://wa.me/${digits}`;

export function contactChannels(config: ChannelConfig): Channel[] {
  const channels: (Channel | false)[] = [
    !!config.email && { id: "email", label: "Email", value: config.email, href: `mailto:${config.email}` },
    !!config.whatsapp && { id: "whatsapp", label: "WhatsApp", value: formatPhone(config.whatsapp), href: whatsappAddress(config.whatsapp) },
    !!config.github && { id: "github", label: "GitHub", value: shortUrl(config.github), href: config.github },
    !!config.linkedin && { id: "linkedin", label: "LinkedIn", value: shortUrl(config.linkedin), href: config.linkedin },
  ];
  return channels.filter((channel): channel is Channel => channel !== false);
}

export type SocialId = "instagram" | "linkedin" | "whatsapp" | "dribbble" | "behance";

export interface Social {
  id: SocialId;
  label: string;
  /** Null until the profile address has been added. */
  href: string | null;
}

const SOCIAL_LABELS: [SocialId, string][] = [
  ["instagram", "Instagram"],
  ["linkedin", "LinkedIn"],
  ["whatsapp", "WhatsApp"],
  ["dribbble", "Dribbble"],
  ["behance", "Behance"],
];

/** The footer's row of profiles, always all five, in this order. */
export function socialLinks(config: Record<SocialId, string>): Social[] {
  return SOCIAL_LABELS.map(([id, label]) => {
    const value = config[id];
    const href = !value ? null : id === "whatsapp" ? whatsappAddress(value) : value;
    return { id, label, href };
  });
}
