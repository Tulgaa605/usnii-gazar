import Link from "next/link";
import { notFound } from "next/navigation";
import { BasinCard } from "@/components/BasinCard";
import { InnerFrame } from "@/components/InnerFrame";
import { RichText } from "@/components/RichText";
import { SafeImage } from "@/components/SafeImage";
import { isPhoto } from "@/lib/format";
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
  const photo = basin.image && isPhoto(basin.image) ? basin.image : "";
  return (
    <InnerFrame path={`/basins/${slug}`} kicker={`${basin.region} бүс`} title={basin.title} lead={basin.summary}>
      {photo ? <SafeImage src={photo} alt={basin.title} className="page-photo" /> : null}
      <RichText text={basin.body} />
      <p className="note">Холбоо барих мэдээллийг Усны газраас лавлана: {site.settings.email}, {site.settings.phone}.</p>
      <Link className="btn line" href="/basins">Бүх сав газар</Link>
      {others.length > 0 && (
        <div className="page-highlights">
          <h2>Энэ бүсийн бусад сав</h2>
          <div className="basin-grid">
            {others.map((item) => (
              <BasinCard key={item.id} basin={item} />
            ))}
          </div>
        </div>
      )}
    </InnerFrame>
  );
}
