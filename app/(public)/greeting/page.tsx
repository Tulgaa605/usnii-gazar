import { PageView } from "@/components/PageView";
import { getSite } from "@/lib/store";

export const dynamic = "force-dynamic";
export const metadata = { title: "Даргын мэндчилгээ" };

export default function GreetingPage() {
  return <PageView page={getSite().pages.greeting} quote />;
}
