import Link from "next/link";
import { notFound } from "next/navigation";
import { PageView } from "@/components/PageView";
import { SafeImage } from "@/components/SafeImage";
import { getSite } from "@/lib/store";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  if (slug === "surgalt") return { title: "Сургалт" };
  return { title: (await getSite()).customPages.find((item) => item.slug === slug)?.title ?? "Хуудас" };
}

export default async function CustomPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const site = await getSite();
  if (slug === "surgalt") {
    const items = site.trainings ?? [];
    return (
      <>
        <section className="page-hero">
          <div className="orb" />
          <div className="wrap page-hero-inner">
            <nav className="crumb"><Link href="/">Нүүр</Link><span>/</span><span>Мэдээ мэдээлэл</span></nav>
            <p className="kicker">Мэдээ мэдээлэл</p>
            <h1>Сургалт</h1>
          </div>
        </section>
        <section className="section">
          <div className="wrap services-grid">
            {items.map((item) => (
              <Link className="news-card" key={item.id} href={`/training/${item.slug}`}>
                <SafeImage src={item.image} alt="" />
                <h3>{item.title}</h3>
                <p className="muted">{item.excerpt}</p>
                <span className="more">Дэлгэрэнгүй →</span>
              </Link>
            ))}
          </div>
          {items.length === 0 && <div className="wrap"><p className="note">Сургалтын мэдээлэл алга.</p></div>}
        </section>
      </>
    );
  }
  const page = site.customPages.find((item) => item.slug === slug);
  if (!page) notFound();
  return <PageView page={page} />;
}
