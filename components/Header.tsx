"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { usePathname } from "next/navigation";
import { Logo } from "./Logo";
import type { MenuItem, MenuLink, Settings } from "@/lib/types";

function ItemLink({ href, className, children, onClick }: { href: string; className?: string; children: ReactNode; onClick?: () => void }) {
  if (!href || href === "#") return <span className={className}>{children}</span>;
  if (href.startsWith("http")) {
    return (
      <a className={className} href={href} target="_blank" rel="noreferrer" onClick={onClick}>
        {children}
      </a>
    );
  }
  return (
    <Link className={className} href={href} onClick={onClick}>
      {children}
    </Link>
  );
}

function visibleKids(item: MenuLink) {
  return (item.children ?? []).filter((child) => child.visible);
}

function fitDropdowns(root: HTMLElement | null) {
  if (!root || window.innerWidth <= 1360) return;
  root.querySelectorAll<HTMLElement>(".dropdown").forEach((menu) => {
    const rect = menu.getBoundingClientRect();
    if (rect.width < 8) return;
    if (!menu.classList.contains("flip") && rect.right > window.innerWidth - 8) {
      menu.classList.add("flip");
    }
    if (menu.classList.contains("flip") && menu.getBoundingClientRect().left < 8) {
      menu.classList.remove("flip");
    }
  });
}

export function Header({ menus, settings }: { menus: MenuItem[]; settings: Settings }) {
  const path = usePathname();
  const headerRef = useRef<HTMLElement>(null);
  const [open, setOpen] = useState(false);
  const [opened, setOpened] = useState<string[]>([]);
  const [progress, setProgress] = useState(0);
  const visible = menus.filter((item) => item.visible);

  useEffect(() => {
    setOpen(false);
    setOpened([]);
  }, [path]);

  useEffect(() => {
    const header = headerRef.current;
    if (!header) return;
    const fit = () => fitDropdowns(header);
    const onMove = () => requestAnimationFrame(fit);
    fit();
    header.addEventListener("mouseover", onMove);
    header.addEventListener("focusin", onMove);
    window.addEventListener("resize", fit);
    return () => {
      header.removeEventListener("mouseover", onMove);
      header.removeEventListener("focusin", onMove);
      window.removeEventListener("resize", fit);
    };
  }, []);

  useEffect(() => {
    const onScroll = () => {
      const el = document.documentElement;
      const max = el.scrollHeight - el.clientHeight;
      setProgress(max > 0 ? el.scrollTop / max : 0);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const active = (href: string) => href !== "#" && href !== "" && (href === "/" ? path === "/" : path === href || path.startsWith(`${href}/`));
  const toggle = (id: string) => setOpened((ids) => (ids.includes(id) ? ids.filter((item) => item !== id) : [...ids, id]));

  const branch = (items: MenuLink[]) => items.filter((item) => item.visible).map((item) => {
    const kids = visibleKids(item);
    return (
      <div className={`drop-item ${opened.includes(item.id) ? "open" : ""}`} key={item.id}>
        <ItemLink href={item.href} className={active(item.href) ? "active" : ""}>
          {item.label}
        </ItemLink>
        {kids.length > 0 && (
          <button className="chev" aria-label={`${item.label} дэд цэс`} onClick={() => toggle(item.id)}>
            ▾
          </button>
        )}
        {kids.length > 0 && <div className="dropdown nested">{branch(kids)}</div>}
      </div>
    );
  });

  return (
    <header ref={headerRef} className={`header ${open ? "open" : ""}`}>
      <div className="progress" style={{ width: `${progress * 100}%` }} />
      <div className="wrap header-inner">
        <Link href="/" aria-label="Нүүр хуудас">
          <Logo />
        </Link>
        <button className="burger" aria-expanded={open} aria-label="Цэс" onClick={() => setOpen((v) => !v)}>
          Цэс
        </button>
        <nav className="nav" aria-label="Үндсэн цэс">
          {visible.map((item) => {
            const kids = visibleKids(item);
            return (
              <div className={`nav-item ${opened.includes(item.id) ? "open" : ""}`} key={item.id}>
                <ItemLink href={item.href} className={`nav-link ${active(item.href) ? "active" : ""}`}>
                  {item.label}
                </ItemLink>
                {kids.length > 0 && (
                  <button className="chev" aria-label={`${item.label} дэд цэс`} onClick={() => toggle(item.id)}>
                    ▾
                  </button>
                )}
                {kids.length > 0 && <div className="dropdown">{branch(kids)}</div>}
              </div>
            );
          })}
        </nav>
        <ItemLink href="/contact" className="header-cta">
          {settings.email ? "Хүсэлт илгээх" : "Холбоо барих"}
        </ItemLink>
      </div>
    </header>
  );
}
