import Link from "next/link";
import { notFound } from "next/navigation";
import { RichText } from "@/components/RichText";
import { SafeImage } from "@/components/SafeImage";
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
  return (
    <>
      <section className="page-hero">
        <div className="orb" />
        <div className="wrap page-hero-inner">
          <nav className="crumb"><Link href="/">Нүүр</Link><span>/</span><Link href="/services">Үйлчилгээ</Link></nav>
          <p className="kicker">Үйлчилгээ</p>
          <h1>{item.title}</h1>
        </div>
      </section>
      <section className="section">
        <div className="wrap split">
          <div>
            <p className="lead">{item.summary}</p>
            <RichText text={item.body} />
            <Link className="btn primary" href="/contact">Хүсэлт илгээх</Link>
          </div>
          <SafeImage src={item.image} alt={item.title} />
        </div>
      </section>
    </>
  );
}
