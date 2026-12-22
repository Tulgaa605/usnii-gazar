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
  return { title: (await getSite()).services.find((item) => item.slug === slug)?.title ?? "Үйлчилгээ" };
}

export default async function ServicePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const site = await getSite();
  const item = site.services.find((row) => row.slug === slug);
  if (!item) notFound();
  const photo = item.image && isPhoto(item.image) ? item.image : "";
  return (
    <InnerFrame path={`/services/${slug}`} kicker="Үйлчилгээ" title={item.title} lead={item.summary}>
      {photo ? <SafeImage src={photo} alt={item.title} className="page-photo" /> : null}
      <RichText text={item.body} />
      <Link className="btn primary" href="/contact">Хүсэлт илгээх</Link>
    </InnerFrame>
  );
}
