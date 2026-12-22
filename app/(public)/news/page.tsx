import Link from "next/link";
import { NewsBrowser } from "@/components/NewsBrowser";
import { getSite } from "@/lib/store";

export const dynamic = "force-dynamic";
export const metadata = { title: "Мэдээ" };

export default async function NewsPage() {
  const site = await getSite();
  return (
    <>
      <section className="page-hero">
        <div className="orb" />
        <div className="wrap page-hero-inner">
          <nav className="crumb"><Link href="/">Нүүр</Link><span>/</span><span>Мэдээ</span></nav>
          <p className="kicker">Мэдээ мэдээлэл</p>
          <h1>Цаг үеийн мэдээ, хөтөлбөр арга хэмжээ</h1>
        </div>
      </section>
      <section className="section">
        <div className="wrap">
          <NewsBrowser items={site.news} />
        </div>
      </section>
    </>
  );
}
