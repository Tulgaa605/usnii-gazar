"use client";

import Link from "next/link";
import { useEffect, useState, type ReactNode } from "react";
import { usePathname } from "next/navigation";
import { Logo } from "./Logo";
import type { MenuItem, Settings } from "@/lib/types";

function ItemLink({ href, className, children, onClick }: { href: string; className?: string; children: ReactNode; onClick?: () => void }) {
  if (href.startsWith("http")) {
    return (
      <a className={className} href={href} target="_blank" rel="noreferrer" onClick={onClick}>
        {children}
      </a>
    );
  }
  return (
    <Link className={className} href={href || "/"} onClick={onClick}>
      {children}
    </Link>
  );
}

export function Header({ menus, settings }: { menus: MenuItem[]; settings: Settings }) {
  const path = usePathname();
  const [open, setOpen] = useState(false);
  const [sub, setSub] = useState("");
  const [progress, setProgress] = useState(0);
  const visible = menus.filter((item) => item.visible);

  useEffect(() => {
    setOpen(false);
    setSub("");
  }, [path]);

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

  const active = (href: string) => href === "/" ? path === "/" : path === href || path.startsWith(`${href}/`);

  return (
    <header className={`header ${open ? "open" : ""}`}>
      <div className="progress" style={{ width: `${progress * 100}%` }} />
      <div className="wrap header-inner">
        <Link href="/" aria-label="Нүүр хуудас">
          <Logo />
        </Link>
        <button className="burger" aria-expanded={open} aria-label="Цэс" onClick={() => setOpen((v) => !v)}>
          Цэс
        </button>
        <nav className="nav" aria-label="Үндсэн цэс">
          {visible.map((item) => (
            <div className={`nav-item ${sub === item.id ? "open" : ""}`} key={item.id}>
              <ItemLink href={item.href} className={`nav-link ${active(item.href) ? "active" : ""}`}>
                {item.label}
              </ItemLink>
              {item.children.some((child) => child.visible) && (
                <button className="chev" aria-label={`${item.label} дэд цэс`} onClick={() => setSub((id) => (id === item.id ? "" : item.id))}>
                  ▾
                </button>
              )}
              {item.children.some((child) => child.visible) && (
                <div className="dropdown">
                  {item.children.filter((child) => child.visible).map((child) => (
                    <ItemLink key={child.id} href={child.href}>
                      {child.label}
                    </ItemLink>
                  ))}
                </div>
              )}
            </div>
          ))}
        </nav>
        <ItemLink href="/contact" className="header-cta">
          {settings.email ? "Хүсэлт илгээх" : "Холбоо барих"}
        </ItemLink>
      </div>
    </header>
  );
}
