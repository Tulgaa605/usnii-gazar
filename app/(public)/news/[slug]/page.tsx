import Link from "next/link";
import { notFound } from "next/navigation";
import { RichText } from "@/components/RichText";
import { SafeImage } from "@/components/SafeImage";
import { formatDate } from "@/lib/format";
import { getSite } from "@/lib/store";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  return { title: (await getSite()).news.find((item) => item.slug === slug)?.title ?? "Мэдээ" };
}

export default async function NewsArticle({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const site = await getSite();
  const item = site.news.find((row) => row.slug === slug);
  if (!item) notFound();
  const more = site.news.filter((row) => row.id !== item.id).slice(0, 3);
  return (
    <>
      <section className="page-hero">
        <div className="orb" />
        <div className="wrap page-hero-inner">
          <nav className="crumb"><Link href="/">Нүүр</Link><span>/</span><Link href="/news">Мэдээ</Link></nav>
          <p className="kicker">{item.category}</p>
          <h1>{item.title}</h1>
          <p className="date">{formatDate(item.date)}</p>
        </div>
      </section>
      <section className="section">
        <div className="wrap split">
          <div>
            <p className="lead">{item.excerpt}</p>
            <RichText text={item.body} />
            <Link className="btn line" href="/news">Бүх мэдээ</Link>
          </div>
          <SafeImage src={item.image} alt="" />
        </div>
        <div className="wrap cards" style={{ marginTop: 28 }}>
          {more.map((row) => (
            <Link className="card" key={row.id} href={`/news/${row.slug}`}>
              <span className="tag">{row.category}</span>
              <h3>{row.title}</h3>
              <p>{formatDate(row.date)}</p>
            </Link>
          ))}
        </div>
      </section>
    </>
  );
}
