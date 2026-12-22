import Link from "next/link";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { ScrollReveal } from "@/components/ScrollReveal";
import { getSite } from "@/lib/store";

export const dynamic = "force-dynamic";

export default async function PublicLayout({ children }: { children: React.ReactNode }) {
  const site = await getSite();
  return (
    <>
      <a className="skip" href="#content">Агуулга руу алгасах</a>
      <div className="topbar">
        <div className="wrap topbar-inner">
          <span className="topbar-links">
            <Link href="/">Эхлэл</Link>
            <Link href="/contact">Санал хүсэлт</Link>
            <Link href="/contact">Холбоо барих</Link>
          </span>
          <span>{site.settings.hours}</span>
          <span>{site.settings.phone}</span>
          <span>{site.settings.email}</span>
        </div>
      </div>
      <Header menus={site.menus} settings={site.settings} />
      <main id="content">{children}</main>
      <ScrollReveal />
      <Footer site={site} />
    </>
  );
}
