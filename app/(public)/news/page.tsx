import { InnerFrame } from "@/components/InnerFrame";
import { NewsBrowser } from "@/components/NewsBrowser";
import { getSite } from "@/lib/store";

export const dynamic = "force-dynamic";
export const metadata = { title: "Мэдээ" };

export default async function NewsPage() {
  const site = await getSite();
  return (
    <InnerFrame path="/news" kicker="Мэдээ мэдээлэл" title="Цаг үеийн мэдээ, хөтөлбөр арга хэмжээ" article={false}>
      <NewsBrowser items={site.news} />
    </InnerFrame>
  );
}
