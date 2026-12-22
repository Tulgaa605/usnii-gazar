import { PageView } from "@/components/PageView";
import { getSite } from "@/lib/store";

export const dynamic = "force-dynamic";
export const metadata = { title: "Бидний тухай" };

export default async function AboutPage() {
  return <PageView page={(await getSite()).pages.about} path="/about" />;
}
