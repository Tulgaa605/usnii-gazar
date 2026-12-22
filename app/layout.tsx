import type { Metadata } from "next";
import { Manrope, Source_Serif_4 } from "next/font/google";
import { getSite } from "@/lib/store";
import "./globals.css";

const sans = Manrope({ subsets: ["cyrillic", "latin"], variable: "--font-sans" });
const serif = Source_Serif_4({ subsets: ["cyrillic", "latin"], variable: "--font-serif" });

export async function generateMetadata(): Promise<Metadata> {
  const site = await getSite();
  return {
    title: { default: site.settings.siteName, template: `%s · ${site.settings.siteName}` },
    description: site.settings.aboutShort,
  };
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="mn" className={`${sans.variable} ${serif.variable}`}>
      <body>{children}</body>
    </html>
  );
}
