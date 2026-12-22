import { HomeView } from "@/components/HomeView";
import { getSite } from "@/lib/store";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  return <HomeView site={await getSite()} />;
}
