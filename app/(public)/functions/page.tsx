import { PageView } from "@/components/PageView";
import { getSite } from "@/lib/store";

export const dynamic = "force-dynamic";
export const metadata = { title: "Чиг үүрэг" };

export default async function FunctionsPage() {
  return <PageView page={(await getSite()).pages.functions} path="/functions" />;
}
