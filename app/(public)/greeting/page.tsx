import { PageView } from "@/components/PageView";
import { getSite } from "@/lib/store";

export const dynamic = "force-dynamic";
export const metadata = { title: "Даргын мэндчилгээ" };

export default async function GreetingPage() {
  return <PageView page={(await getSite()).pages.greeting} path="/greeting" quote />;
}
