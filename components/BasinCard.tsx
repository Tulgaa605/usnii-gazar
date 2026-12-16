import Link from "next/link";
import type { Basin } from "@/lib/types";
import { safeSrc } from "@/lib/format";

export function BasinCard({ basin, index }: { basin: Basin; index?: number }) {
  const src = safeSrc(basin.image);
  return (
    <Link className={`basin-card${src ? " has-photo" : ""}`} data-region={basin.region} href={`/basins/${basin.slug}`}>
      {src ? <span className="basin-bg" style={{ backgroundImage: `url("${src.replace(/["\\()]/g, "")}")` }} aria-hidden="true" /> : null}
      {index != null ? <span className="basin-no">{String(index + 1).padStart(2, "0")}</span> : null}
      <span className="basin-copy">
        <span className="region">{basin.region}</span>
        <h3>{basin.title.replace(" сав газрын захиргаа", "")}</h3>
        <p>{basin.summary}</p>
      </span>
    </Link>
  );
}
