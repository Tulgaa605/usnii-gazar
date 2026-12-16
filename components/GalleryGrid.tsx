"use client";

import { useEffect, useState } from "react";
import type { GalleryImage } from "@/lib/types";
import { SafeImage } from "./SafeImage";

export function GalleryGrid({ images }: { images: GalleryImage[] }) {
  const [active, setActive] = useState<GalleryImage | null>(null);

  useEffect(() => {
    if (!active) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setActive(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [active]);

  return (
    <>
      <div className="gallery-grid">
        {images.map((image) => (
          <figure key={image.id} onClick={() => setActive(image)} style={{ cursor: "zoom-in", margin: 0 }}>
            <SafeImage src={image.url} alt={image.title} className="" />
            <figcaption className="cap">{image.title}</figcaption>
          </figure>
        ))}
      </div>
      {active && (
        <div className="lightbox" onClick={() => setActive(null)} role="dialog" aria-modal="true">
          <figure onClick={(event) => event.stopPropagation()}>
            <SafeImage src={active.url} alt={active.title} className="" />
            <figcaption>
              <strong>{active.title}</strong>
              <div>{active.caption}</div>
            </figcaption>
          </figure>
        </div>
      )}
    </>
  );
}
