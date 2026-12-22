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
    <Link className={className} href={href} prefetch onClick={onClick}>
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
  const lockedMenu = useRef<string | null>(null);
  const [open, setOpen] = useState(false);
  const [opened, setOpened] = useState<string[]>([]);
  const [dismissed, setDismissed] = useState(false);
  const [progress, setProgress] = useState(0);
  const visible = menus.filter((item) => item.visible);

  const closeMenus = () => {
    const hovered = headerRef.current?.querySelector<HTMLElement>(".nav-item:hover");
    lockedMenu.current = hovered?.dataset.menuId ?? null;
    setOpen(false);
    setOpened([]);
    setDismissed(true);
    if (document.activeElement instanceof HTMLElement) document.activeElement.blur();
  };

  const unlockMenus = () => {
    lockedMenu.current = null;
    setDismissed(false);
  };

  useEffect(() => {
    setOpen(false);
    setOpened([]);
    const nav = headerRef.current?.querySelector(".nav");
    if (nav?.matches(":hover")) {
      const hovered = nav.querySelector<HTMLElement>(".nav-item:hover");
      lockedMenu.current = hovered?.dataset.menuId ?? lockedMenu.current;
      setDismissed(true);
    } else {
      lockedMenu.current = null;
      setDismissed(false);
    }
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
        <ItemLink href={item.href} className={active(item.href) ? "active" : ""} onClick={closeMenus}>
          {item.label}
        </ItemLink>
        {kids.length > 0 && (
          <button className="chev" aria-label={`${item.label} дэд цэс`} onClick={() => { unlockMenus(); toggle(item.id); }}>
            ▾
          </button>
        )}
        {kids.length > 0 && <div className="dropdown nested">{branch(kids)}</div>}
      </div>
    );
  });

  return (
    <header ref={headerRef} className={`header ${open ? "open" : ""} ${dismissed ? "dismissed" : ""}`}>
      <div className="progress" style={{ width: `${progress * 100}%` }} />
      <div className="wrap header-inner">
        <Link href="/" prefetch aria-label="Нүүр хуудас" onClick={closeMenus}>
          <Logo />
        </Link>
        <button className="burger" aria-expanded={open} aria-label="Цэс" onClick={() => { unlockMenus(); setOpen((v) => !v); }}>
          Цэс
        </button>
        <nav
          className="nav"
          aria-label="Үндсэн цэс"
          onMouseLeave={unlockMenus}
          onMouseOver={(event) => {
            if (!dismissed || !lockedMenu.current) return;
            const item = (event.target as HTMLElement).closest<HTMLElement>(".nav-item");
            if (item?.dataset.menuId && item.dataset.menuId !== lockedMenu.current) unlockMenus();
          }}
        >
          {visible.map((item) => {
            const kids = visibleKids(item);
            return (
              <div className={`nav-item ${opened.includes(item.id) ? "open" : ""}`} data-menu-id={item.id} key={item.id}>
                <ItemLink href={item.href} className={`nav-link ${active(item.href) ? "active" : ""}`} onClick={closeMenus}>
                  {item.label}
                </ItemLink>
                {kids.length > 0 && (
                  <button className="chev" aria-label={`${item.label} дэд цэс`} onClick={() => { unlockMenus(); toggle(item.id); }}>
                    ▾
                  </button>
                )}
                {kids.length > 0 && <div className="dropdown">{branch(kids)}</div>}
              </div>
            );
          })}
        </nav>
        <ItemLink href="/contact" className="header-cta" onClick={closeMenus}>
          {settings.email ? "Хүсэлт илгээх" : "Холбоо барих"}
        </ItemLink>
      </div>
    </header>
  );
}
