"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { formatDate } from "@/lib/format";
import type { NewsItem } from "@/lib/types";
import { SafeImage } from "./SafeImage";

export function NewsBrowser({ items }: { items: NewsItem[] }) {
  const [q, setQ] = useState("");
  const [cat, setCat] = useState("Бүгд");
  const cats = ["Бүгд", ...Array.from(new Set(items.map((item) => item.category)))];
  const shown = useMemo(() => {
    return [...items]
      .sort((a, b) => b.date.localeCompare(a.date))
      .filter((item) => (cat === "Бүгд" || item.category === cat) && `${item.title} ${item.excerpt}`.toLowerCase().includes(q.trim().toLowerCase()));
  }, [items, q, cat]);

  return (
    <>
      <div className="filters">
        {cats.map((item) => (
          <button key={item} className={`chip ${cat === item ? "on" : ""}`} onClick={() => setCat(item)}>{item}</button>
        ))}
        <input className="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Мэдээ хайх" />
      </div>
      <div className="services-grid">
        {shown.map((item) => (
          <Link className="news-card" key={item.id} href={`/news/${item.slug}`} prefetch>
            <SafeImage src={item.image} alt="" />
            <div className="detail-meta"><span className="tag">{item.category}</span><span className="date">{formatDate(item.date)}</span></div>
            <h3>{item.title}</h3>
            <p className="muted">{item.excerpt}</p>
          </Link>
        ))}
      </div>
      {shown.length === 0 && <p className="note">Илэрц алга.</p>}
    </>
  );
}
