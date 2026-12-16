import { PageView } from "@/components/PageView";
import { getSite } from "@/lib/store";

export const dynamic = "force-dynamic";
export const metadata = { title: "Бидний тухай" };

export default function AboutPage() {
  return <PageView page={getSite().pages.about} />;
}
