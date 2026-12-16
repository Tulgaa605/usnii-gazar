import { PageView } from "@/components/PageView";
import { getSite } from "@/lib/store";

export const dynamic = "force-dynamic";
export const metadata = { title: "Чиг үүрэг" };

export default function FunctionsPage() {
  return <PageView page={getSite().pages.functions} />;
}
