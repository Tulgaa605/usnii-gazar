"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";

const SELECTOR = [
  ".page-hero-inner",
  ".section-head",
  ".card",
  ".service-card",
  ".news-card",
  ".feature",
  ".side-news > a",
  ".basin-card",
  ".stat",
  ".gallery-strip > a",
  ".gallery-grid > figure",
  ".cta-band",
  ".split > *",
  ".vacancy",
  ".filters",
].join(",");

function hydrated(node: Element) {
  return Object.keys(node).some((key) => key.startsWith("__reactFiber$"));
}

function contentHydrated(main: HTMLElement) {
  const node = main.querySelector("h1, h2, a, p") ?? main.firstElementChild;
  if (!node) return false;
  return hydrated(node);
}

export function ScrollReveal() {
  const pathname = usePathname();

  useEffect(() => {
    const main = document.getElementById("content");
    if (!main) return;

    let cancelled = false;
    let frame = 0;
    let io: IntersectionObserver | null = null;
    let mo: MutationObserver | null = null;

    const start = () => {
      if (cancelled) return;
      const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const seen = new WeakSet<HTMLElement>();
      const pending = new WeakSet<HTMLElement>();

      io = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            const tall = entry.boundingClientRect.height > window.innerHeight * 0.85;
            if (!tall && entry.intersectionRatio < 0.08) return;
            entry.target.classList.add("in");
            io?.unobserve(entry.target);
          });
        },
        { threshold: [0, 0.08, 0.12], rootMargin: "0px 0px -4% 0px" },
      );

      const arm = (node: HTMLElement) => {
        if (cancelled || seen.has(node) || pending.has(node) || node.closest(".hero")) return;
        if (node.classList.contains("reveal") || node.parentElement?.closest(".reveal")) return;
        if (!hydrated(node)) {
          pending.add(node);
          requestAnimationFrame(() => {
            pending.delete(node);
            arm(node);
          });
          return;
        }
        seen.add(node);
        const parent = node.parentElement;
        node.classList.add("reveal");
        if (parent) {
          const index = [...parent.children].filter((child) => child.classList.contains("reveal")).indexOf(node);
          node.style.transitionDelay = `${Math.min(Math.max(index, 0), 7) * 70}ms`;
        }
        if (reduced) {
          node.classList.add("in");
          return;
        }
        io?.observe(node);
      };

      const scan = (root: ParentNode) => {
        if (root instanceof HTMLElement && root.matches(SELECTOR)) arm(root);
        root.querySelectorAll<HTMLElement>(SELECTOR).forEach(arm);
      };

      scan(main);
      mo = new MutationObserver((mutations) => {
        mutations.forEach((mutation) => {
          mutation.addedNodes.forEach((added) => {
            if (added instanceof HTMLElement) scan(added);
          });
        });
      });
      mo.observe(main, { childList: true, subtree: true });
    };

    const wait = () => {
      if (cancelled) return;
      if (contentHydrated(main)) {
        start();
        return;
      }
      frame = requestAnimationFrame(wait);
    };

    frame = requestAnimationFrame(wait);

    return () => {
      cancelled = true;
      cancelAnimationFrame(frame);
      io?.disconnect();
      mo?.disconnect();
    };
  }, [pathname]);

  return null;
}
