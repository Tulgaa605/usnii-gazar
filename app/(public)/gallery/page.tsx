import { GalleryGrid } from "@/components/GalleryGrid";
import { InnerFrame } from "@/components/InnerFrame";
import { getSite } from "@/lib/store";

export const dynamic = "force-dynamic";
export const metadata = { title: "Зургийн цомог" };

export default async function GalleryPage() {
  const site = await getSite();
  return (
    <InnerFrame path="/gallery" kicker="Цомог" title="Усны орчин" article={false}>
      <GalleryGrid images={site.gallery} />
    </InnerFrame>
  );
}
