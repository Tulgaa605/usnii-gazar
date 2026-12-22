import Link from "next/link";
import { notFound } from "next/navigation";
import { BasinCard } from "@/components/BasinCard";
import { RichText } from "@/components/RichText";
import { SafeImage } from "@/components/SafeImage";
import { getSite } from "@/lib/store";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const basin = (await getSite()).basins.find((item) => item.slug === slug);
  return { title: basin?.title ?? "Сав газар" };
}

export default async function BasinPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const site = await getSite();
  const basin = site.basins.find((item) => item.slug === slug);
  if (!basin) notFound();
  const others = site.basins.filter((item) => item.region === basin.region && item.id !== basin.id).slice(0, 3);
  return (
    <>
      <section className="page-hero">
        <div className="orb" />
        <div className="wrap page-hero-inner">
          <nav className="crumb"><Link href="/">Нүүр</Link><span>/</span><Link href="/basins">Сав газар</Link><span>/</span><span>{basin.region}</span></nav>
          <p className="kicker">{basin.region} бүс</p>
          <h1>{basin.title}</h1>
        </div>
      </section>
      <section className="section">
        <div className="wrap split">
          <div>
            <p className="lead">{basin.summary}</p>
            <RichText text={basin.body} />
            <p className="note">Холбоо барих мэдээллийг Усны газраас лавлана: {site.settings.email}, {site.settings.phone}.</p>
            <Link className="btn line" href="/basins">Бүх сав газар</Link>
          </div>
          <SafeImage src={basin.image || "/art/lake.svg"} alt={basin.title} />
        </div>
        {others.length > 0 && (
          <div className="wrap" style={{ marginTop: 28 }}>
            <h2>Энэ бүсийн бусад сав</h2>
            <div className="basin-grid">
              {others.map((item) => (
                <BasinCard key={item.id} basin={item} />
              ))}
            </div>
          </div>
        )}
      </section>
    </>
  );
}
