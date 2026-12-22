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

const MAPS_LINK = "https://www.google.com/maps?ll=47.915329,106.877086&z=16&t=m&hl=mn&gl=MN&cid=2573441656836886213";
const MAPS_EMBED = "https://maps.google.com/maps?cid=2573441656836886213&ll=47.915329,106.877086&z=16&t=m&hl=mn&gl=MN&output=embed";

export function Footer({ site }: { site: SiteData }) {
  const { settings, menus, services } = site;
  return (
    <footer className="footer">
      <div className="wrap footer-grid with-map">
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
              : <Link key={item.id} href={href} prefetch>{item.label}</Link>;
          })}
        </div>
        <div>
          <h3>Үйлчилгээ</h3>
          {services.map((item) => (
            <Link key={item.id} href={`/services/${item.slug}`} prefetch>{item.title}</Link>
          ))}
        </div>
        <div>
          <h3>Холбоо</h3>
          <Link href="/contact" prefetch>Санал, хүсэлт</Link>
          <Link href="/vacancies" prefetch>Сул орон тоо</Link>
          <Link href="/transparency" prefetch>Ил тод байдал</Link>
          <Link href="/gallery" prefetch>Зургийн цомог</Link>
          {settings.facebook && (
            <a href={settings.facebook} target="_blank" rel="noreferrer">Facebook</a>
          )}
          <Link href="/admin">Админ самбар</Link>
        </div>
        <div className="footer-map">
          <h3>Байршил</h3>
          <iframe
            title="Усны газрын байршил"
            src={MAPS_EMBED}
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            allowFullScreen
          />
          <a href={MAPS_LINK} target="_blank" rel="noreferrer">Газрын зураг дээр нээх</a>
        </div>
      </div>
      <div className="wrap legal">
        <span>© {new Date().getFullYear()} {settings.siteName}. {settings.tagline}.</span>
        <span>Мэдээллийн эх: water.gov.mn</span>
      </div>
    </footer>
  );
}
