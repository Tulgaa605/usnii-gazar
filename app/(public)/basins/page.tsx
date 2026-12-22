import { BasinExplorer } from "@/components/BasinExplorer";
import { InnerFrame } from "@/components/InnerFrame";
import { getSite } from "@/lib/store";

export const dynamic = "force-dynamic";
export const metadata = { title: "Сав газрууд" };

export default async function BasinsPage() {
  const site = await getSite();
  return (
    <InnerFrame path="/basins" kicker="Сав газрын захиргаа" title="Монгол орны усны сав газрууд" article={false} nav={false}>
      <BasinExplorer basins={site.basins} />
    </InnerFrame>
  );
}
