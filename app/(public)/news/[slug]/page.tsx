import Link from "next/link";
import { notFound } from "next/navigation";
import { InnerFrame } from "@/components/InnerFrame";
import { RichText } from "@/components/RichText";
import { SafeImage } from "@/components/SafeImage";
import { formatDate, isPhoto } from "@/lib/format";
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
  const photo = item.image && isPhoto(item.image) ? item.image : "";
  return (
    <InnerFrame path={`/news/${slug}`} kicker={item.category} title={item.title} titleClass="article-title" meta={formatDate(item.date)}>
      {photo ? <SafeImage src={photo} alt="" className="page-photo" /> : null}
      <p className="lead">{item.excerpt}</p>
      <RichText text={item.body} />
      <Link className="btn line" href="/news">Бүх мэдээ</Link>
      {more.length > 0 && (
        <div className="cards page-highlights">
          {more.map((row) => (
            <Link className="card" key={row.id} href={`/news/${row.slug}`}>
              <span className="tag">{row.category}</span>
              <h3>{row.title}</h3>
              <p>{formatDate(row.date)}</p>
            </Link>
          ))}
        </div>
      )}
    </InnerFrame>
  );
}
