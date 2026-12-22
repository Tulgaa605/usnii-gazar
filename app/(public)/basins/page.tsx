import Link from "next/link";
import { BasinExplorer } from "@/components/BasinExplorer";
import { getSite } from "@/lib/store";

export const dynamic = "force-dynamic";
export const metadata = { title: "Сав газрууд" };

export default async function BasinsPage() {
  const site = await getSite();
  return (
    <>
      <section className="page-hero">
        <div className="orb" />
        <div className="wrap page-hero-inner">
          <nav className="crumb"><Link href="/">Нүүр</Link><span>/</span><span>Сав газар</span></nav>
          <p className="kicker">Сав газрын захиргаа</p>
          <h1>Монгол орны усны сав газрууд</h1>
        </div>
      </section>
      <section className="section">
        <div className="wrap">
          <BasinExplorer basins={site.basins} />
        </div>
      </section>
    </>
  );
}
