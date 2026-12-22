import Link from "next/link";
import type { ReactNode } from "react";
import { getSite } from "@/lib/store";
import { SectionNav, sectionFor } from "./SectionNav";

export async function InnerFrame({
  path,
  kicker,
  title,
  lead,
  meta,
  titleClass,
  article = true,
  articleClass,
  nav = true,
  children,
}: {
  path: string;
  kicker?: string;
  title: string;
  lead?: string;
  meta?: string;
  titleClass?: string;
  article?: boolean;
  articleClass?: string;
  nav?: boolean;
  children: ReactNode;
}) {
  const site = await getSite();
  const section = sectionFor(site.menus, path);
  const hasNav = nav && Boolean(section && (section.children ?? []).some((item) => item.visible !== false));
  const sectionHref = section?.href && section.href !== "#" ? section.href : "";

  return (
    <>
      <section className="page-hero page-hero-compact">
        <div className="wrap page-hero-inner">
          <nav className="crumb">
            <Link href="/">Нүүр</Link>
            {section && section.label !== title ? (
              <>
                <span>/</span>
                {sectionHref && sectionHref !== path ? <Link href={sectionHref}>{section.label}</Link> : <span>{section.label}</span>}
              </>
            ) : null}
            <span>/</span>
            <span>{title}</span>
          </nav>
          {kicker ? <p className="kicker">{kicker}</p> : null}
          <h1 className={titleClass}>{title}</h1>
          {lead ? <p className="page-hero-lead">{lead}</p> : null}
          {meta ? <p className="date">{meta}</p> : null}
        </div>
      </section>
      <section className="section page-body">
        <div className={`wrap page-shell${hasNav ? "" : " solo"}`}>
          {hasNav ? <SectionNav menus={site.menus} path={path} /> : null}
          {article ? <article className={`page-article${articleClass ? ` ${articleClass}` : ""}`}>{children}</article> : <div className="page-main">{children}</div>}
        </div>
      </section>
    </>
  );
}
