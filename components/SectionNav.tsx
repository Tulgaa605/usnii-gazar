import Link from "next/link";
import type { MenuItem, MenuLink } from "@/lib/types";
import { SectionNavFold } from "./SectionNavFold";

function visible(item: MenuLink) {
  return item.visible !== false;
}

function navPath(path: string) {
  return path.startsWith("/training/") ? "/p/surgalt" : path;
}

function hrefMatches(href: string, path: string) {
  if (!href || href === "#") return false;
  return href === path || (href !== "/" && path.startsWith(`${href}/`));
}

function containsPath(item: MenuLink, path: string): boolean {
  if (hrefMatches(item.href, path)) return true;
  return (item.children ?? []).some((child) => containsPath(child, path));
}

export function sectionFor(menus: MenuItem[], path: string) {
  const current = navPath(path);
  return menus.find((menu) => visible(menu) && (hrefMatches(menu.href, current) || (menu.children ?? []).some((child) => containsPath(child, current)))) ?? null;
}

function NavLinks({ items, path, depth = 0 }: { items: MenuLink[]; path: string; depth?: number }) {
  return (
    <ul className={depth ? "section-nav-sub" : undefined}>
      {items.filter(visible).map((item) => {
        const kids = (item.children ?? []).filter(visible);
        const current = hrefMatches(item.href, path);
        return (
          <li key={item.id}>
            {item.href && item.href !== "#" ? (
              <Link href={item.href} className={current ? "on" : undefined} aria-current={current ? "page" : undefined}>
                {item.label}
              </Link>
            ) : (
              <span>{item.label}</span>
            )}
            {kids.length > 0 ? <NavLinks items={kids} path={path} depth={depth + 1} /> : null}
          </li>
        );
      })}
    </ul>
  );
}

export function SectionNav({ menus, path }: { menus: MenuItem[]; path: string }) {
  const current = navPath(path);
  const section = sectionFor(menus, current);
  if (!section) return null;
  const items = (section.children ?? []).filter(visible);
  if (!items.length) return null;

  return (
    <aside className="section-nav">
      <SectionNavFold label={section.label}>
        <p>{section.label}</p>
        {section.href && section.href !== "#" && section.href !== current ? (
          <Link href={section.href} className="section-nav-home">
            Бүгдийг үзэх
          </Link>
        ) : null}
        <NavLinks items={items} path={current} />
      </SectionNavFold>
    </aside>
  );
}
