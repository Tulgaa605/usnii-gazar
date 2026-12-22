import Link from "next/link";
import { Logo } from "./Logo";
import type { MenuLink, SiteData } from "@/lib/types";

function firstHref(item: MenuLink): string {
  if (item.href && item.href !== "#") return item.href;
  for (const child of item.children ?? []) {
    if (!child.visible) continue;
    const href = firstHref(child);
    if (href !== "#") return href;
  }
  return "/";
}

export function Footer({ site }: { site: SiteData }) {
  const { settings, menus, services } = site;
  return (
    <footer className="footer">
      <div className="wrap footer-grid">
        <div>
          <Logo />
          <p>{settings.aboutShort}</p>
          <p>
            {settings.address}
            <br />
            Утас: {settings.phone}
            <br />
            {settings.email}
            <br />
            {settings.hours} ({settings.lunch})
          </p>
        </div>
        <div>
          <h3>Цэс</h3>
          {menus.filter((item) => item.visible).map((item) => {
            const href = firstHref(item);
            return href.startsWith("http")
              ? <a key={item.id} href={href} target="_blank" rel="noreferrer">{item.label}</a>
              : <Link key={item.id} href={href}>{item.label}</Link>;
          })}
        </div>
        <div>
          <h3>Үйлчилгээ</h3>
          {services.map((item) => (
            <Link key={item.id} href={`/services/${item.slug}`}>{item.title}</Link>
          ))}
        </div>
        <div>
          <h3>Холбоо</h3>
          <Link href="/contact">Санал, хүсэлт</Link>
          <Link href="/vacancies">Сул орон тоо</Link>
          <Link href="/transparency">Ил тод байдал</Link>
          <Link href="/gallery">Зургийн цомог</Link>
          {settings.facebook && (
            <a href={settings.facebook} target="_blank" rel="noreferrer">Facebook</a>
          )}
          <Link href="/admin">Админ самбар</Link>
        </div>
      </div>
      <div className="wrap legal">
        <span>© {new Date().getFullYear()} {settings.siteName}. {settings.tagline}.</span>
        <span>Мэдээллийн эх: water.gov.mn</span>
      </div>
    </footer>
  );
}
