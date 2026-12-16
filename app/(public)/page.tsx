import { HomeView } from "@/components/HomeView";
import { getSite } from "@/lib/store";

export const dynamic = "force-dynamic";

export default function HomePage() {
  return <HomeView site={getSite()} />;
}
