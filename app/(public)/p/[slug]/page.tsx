import { notFound } from "next/navigation";
import { PageView } from "@/components/PageView";
import { getSite } from "@/lib/store";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  return { title: getSite().customPages.find((item) => item.slug === slug)?.title ?? "Хуудас" };
}

export default async function CustomPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const page = getSite().customPages.find((item) => item.slug === slug);
  if (!page) notFound();
  return <PageView page={page} />;
}
