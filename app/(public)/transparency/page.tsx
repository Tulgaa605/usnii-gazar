import { PageView } from "@/components/PageView";
import { getSite } from "@/lib/store";

export const dynamic = "force-dynamic";
export const metadata = { title: "Ил тод байдал" };

export default function TransparencyPage() {
  return <PageView page={getSite().pages.transparency} />;
}
