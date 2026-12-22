import type { ReactNode } from "react";
import type { PageContent } from "@/lib/types";
import { isPhoto } from "@/lib/format";
import { InnerFrame } from "./InnerFrame";
import { RichText } from "./RichText";
import { SafeImage } from "./SafeImage";

function statements(body: string) {
  const text = body.replace(/\r/g, "").trim();
  const vision = /АЛСЫН ХАРАА\s*\n+([\s\S]*?)(?=\n+ЭРХЭМ ЗОРИЛГО)/i.exec(text);
  const mission = /ЭРХЭМ ЗОРИЛГО\s*\n+([\s\S]*)$/i.exec(text);
  if (!vision || !mission) return null;
  return { vision: vision[1].trim(), mission: mission[1].trim() };
}

export async function PageView({
  page,
  path,
  quote = false,
  children,
}: {
  page: PageContent;
  path: string;
  quote?: boolean;
  children?: ReactNode;
}) {
  const pair = statements(page.body);
  const photo = page.image && isPhoto(page.image) ? page.image : "";

  return (
    <InnerFrame
      path={path}
      kicker={page.eyebrow}
      title={page.title}
      lead={page.lead && !quote ? page.lead : undefined}
      articleClass={quote ? "letter" : undefined}
    >
      {pair ? (
        <div className="statement-grid">
          <section className="statement-card">
            <p className="kicker">Алсын хараа</p>
            <p>{pair.vision}</p>
          </section>
          <section className="statement-card mission">
            <p className="kicker">Эрхэм зорилго</p>
            <p>{pair.mission}</p>
          </section>
        </div>
      ) : (
        <>
          {photo ? <SafeImage src={photo} alt={page.title} className="page-photo" /> : null}
          <div className="prose">
            {quote && page.lead ? <blockquote className="quote">{page.lead}</blockquote> : null}
            <RichText text={page.body} />
          </div>
        </>
      )}
      {pair && photo ? <SafeImage src={photo} alt="" className="page-photo page-photo-after" /> : null}
      {page.highlights.length > 0 && (
        <div className="cards page-highlights">
          {page.highlights.map((item) => (
            <article className="card" key={item.title}>
              <h3>{item.title}</h3>
              <p>{item.text}</p>
            </article>
          ))}
        </div>
      )}
      {children}
    </InnerFrame>
  );
}
