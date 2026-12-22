import Link from "next/link";
import { GalleryGrid } from "@/components/GalleryGrid";
import { getSite } from "@/lib/store";

export const dynamic = "force-dynamic";
export const metadata = { title: "Зургийн цомог" };

export default async function GalleryPage() {
  const site = await getSite();
  return (
    <>
      <section className="page-hero">
        <div className="orb" />
        <div className="wrap page-hero-inner">
          <nav className="crumb"><Link href="/">Нүүр</Link><span>/</span><span>Зургууд</span></nav>
          <p className="kicker">Цомог</p>
          <h1>Усны орчин</h1>
        </div>
      </section>
      <section className="section">
        <div className="wrap">
          <GalleryGrid images={site.gallery} />
        </div>
      </section>
    </>
  );
}
