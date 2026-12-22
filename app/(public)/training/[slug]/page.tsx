import Link from "next/link";
import { notFound } from "next/navigation";
import { InnerFrame } from "@/components/InnerFrame";
import { RichText } from "@/components/RichText";
import { SafeImage } from "@/components/SafeImage";
import { isPhoto } from "@/lib/format";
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
  const photo = item.image && isPhoto(item.image) ? item.image : "";
  return (
    <InnerFrame path={`/training/${slug}`} kicker="Сургалт" title={item.title} titleClass="article-title">
      {photo ? <SafeImage src={photo} alt="" className="page-photo" /> : null}
      <RichText text={item.body} />
      <Link className="btn line" href="/p/surgalt">Бүх сургалт</Link>
      {more.length > 0 && (
        <div className="cards page-highlights">
          {more.map((row) => (
            <Link className="card" key={row.id} href={`/training/${row.slug}`}>
              <span className="tag">Сургалт</span>
              <h3>{row.title}</h3>
            </Link>
          ))}
        </div>
      )}
    </InnerFrame>
  );
}
