import { DM_Mono, Instrument_Sans, Instrument_Serif, Inter, Plus_Jakarta_Sans } from "next/font/google";

/** The typefaces of the project sites, fetched only by the pages that wear them. */
const jakarta = Plus_Jakarta_Sans({ subsets: ["latin"], variable: "--font-jakarta", display: "swap", preload: false });
const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap", preload: false });
const serif = Instrument_Serif({ subsets: ["latin"], weight: "400", style: ["normal", "italic"], variable: "--font-serif", display: "swap", preload: false });
const sans = Instrument_Sans({ subsets: ["latin"], variable: "--font-instrument", display: "swap", preload: false });
const mono = DM_Mono({ subsets: ["latin"], weight: ["400", "500"], variable: "--font-mono", display: "swap", preload: false });

const modern = `${jakarta.variable} ${inter.variable}`;

export const skinFonts = {
  altio: modern,
  halfway: `${modern} ${mono.variable}`,
  theo: `${serif.variable} ${sans.variable} ${mono.variable}`,
  deverda: serif.variable,
  habit: serif.variable,
};
