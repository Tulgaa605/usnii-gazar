import Link from "next/link";
import type { ReactNode } from "react";
import type { PageContent } from "@/lib/types";
import { RichText } from "./RichText";
import { SafeImage } from "./SafeImage";

export function PageView({ page, quote = false, children }: { page: PageContent; quote?: boolean; children?: ReactNode }) {
  return (
    <>
      <section className="page-hero">
        <div className="orb" />
        <div className="wrap page-hero-inner">
          <nav className="crumb">
            <Link href="/">Нүүр</Link>
            <span>/</span>
            <span>{page.eyebrow}</span>
          </nav>
          <p className="kicker">{page.eyebrow}</p>
          <h1>{page.title}</h1>
        </div>
      </section>
      <section className="section">
        <div className={page.image ? "wrap split" : "wrap"}>
          <div className="prose">
            {quote ? <blockquote className="quote">{page.lead}</blockquote> : page.lead ? <p className="lead">{page.lead}</p> : null}
            <RichText text={page.body} />
          </div>
          {page.image ? <SafeImage src={page.image} alt={page.title} /> : null}
        </div>
        {page.highlights.length > 0 && (
          <div className="wrap cards" style={{ marginTop: 28 }}>
            {page.highlights.map((item) => (
              <article className="card" key={item.title}>
                <h3>{item.title}</h3>
                <p>{item.text}</p>
              </article>
            ))}
          </div>
        )}
        {children}
      </section>
    </>
  );
}
