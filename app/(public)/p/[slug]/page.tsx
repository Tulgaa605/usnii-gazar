import Link from "next/link";
import { notFound } from "next/navigation";
import { InnerFrame } from "@/components/InnerFrame";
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
      <InnerFrame path="/p/surgalt" kicker="Мэдээ мэдээлэл" title="Сургалт" article={false}>
        <div className="services-grid">
          {items.map((item) => (
            <Link className="news-card" key={item.id} href={`/training/${item.slug}`}>
              <SafeImage src={item.image} alt="" />
              <h3>{item.title}</h3>
              <p className="muted">{item.excerpt}</p>
              <span className="more">Дэлгэрэнгүй →</span>
            </Link>
          ))}
        </div>
        {items.length === 0 && <p className="note">Сургалтын мэдээлэл алга.</p>}
      </InnerFrame>
    );
  }
  const page = site.customPages.find((item) => item.slug === slug);
  if (!page) notFound();
  return <PageView page={page} path={`/p/${slug}`} />;
}
