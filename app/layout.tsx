import type { Metadata } from "next";
import { Manrope, Source_Serif_4 } from "next/font/google";
import { seed } from "@/lib/seed";
import { getSite } from "@/lib/store";
import "./globals.css";

const sans = Manrope({ subsets: ["cyrillic", "latin"], variable: "--font-sans" });
const serif = Source_Serif_4({ subsets: ["cyrillic", "latin"], variable: "--font-serif" });

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  let siteName = seed.settings.siteName;
  let description = seed.settings.aboutShort;
  try {
    const site = await getSite();
    siteName = site.settings.siteName;
    description = site.settings.aboutShort;
  } catch {
    // Build and static routes must still render when MySQL is unreachable.
  }
  return {
    title: { default: siteName, template: `%s · ${siteName}` },
    description,
  };
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="mn" className={`${sans.variable} ${serif.variable}`}>
      <body>{children}</body>
    </html>
  );
}
