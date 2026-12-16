"use client";

import { useMemo, useState } from "react";
import type { Basin } from "@/lib/types";
import { BasinCard } from "./BasinCard";

export function BasinExplorer({ basins }: { basins: Basin[] }) {
  const [region, setRegion] = useState("Бүгд");
  const [q, setQ] = useState("");
  const regions = ["Бүгд", ...Array.from(new Set(basins.map((item) => item.region)))];
  const shown = useMemo(() => basins.filter((item) => {
    const hit = `${item.title} ${item.summary}`.toLowerCase().includes(q.trim().toLowerCase());
    return hit && (region === "Бүгд" || item.region === region);
  }), [basins, q, region]);

  return (
    <>
      <div className="filters">
        {regions.map((item) => (
          <button key={item} className={`chip ${region === item ? "on" : ""}`} onClick={() => setRegion(item)}>{item}</button>
        ))}
        <input className="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Сав газар хайх" />
      </div>
      <div className="basin-grid">
        {shown.map((basin, index) => (
          <BasinCard key={basin.id} basin={basin} index={index} />
        ))}
      </div>
      {shown.length === 0 && <p className="note">Илэрц алга. Өөр бүс эсвэл үгээр хайна уу.</p>}
    </>
  );
}
