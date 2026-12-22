import Link from "next/link";
import { notFound } from "next/navigation";
import { RichText } from "@/components/RichText";
import { SafeImage } from "@/components/SafeImage";
import { getSite } from "@/lib/store";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  return { title: (await getSite()).trainings?.find((item) => item.slug === slug)?.title ?? "Сургалт" };
}

export default async function TrainingArticle({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const site = await getSite();
  const items = site.trainings ?? [];
  const item = items.find((row) => row.slug === slug);
  if (!item) notFound();
  const more = items.filter((row) => row.id !== item.id).slice(0, 3);
  return (
    <>
      <section className="page-hero">
        <div className="orb" />
        <div className="wrap page-hero-inner">
          <nav className="crumb"><Link href="/">Нүүр</Link><span>/</span><Link href="/p/surgalt">Сургалт</Link></nav>
          <p className="kicker">Сургалт</p>
          <h1 className="article-title">{item.title}</h1>
        </div>
      </section>
      <section className="section">
        <div className={item.image ? "wrap split" : "wrap"}>
          <div>
            <RichText text={item.body} />
            <Link className="btn line" href="/p/surgalt">Бүх сургалт</Link>
          </div>
          {item.image ? <SafeImage src={item.image} alt="" /> : null}
        </div>
        <div className="wrap cards" style={{ marginTop: 28 }}>
          {more.map((row) => (
            <Link className="card" key={row.id} href={`/training/${row.slug}`}>
              <span className="tag">Сургалт</span>
              <h3>{row.title}</h3>
            </Link>
          ))}
        </div>
      </section>
    </>
  );
}
