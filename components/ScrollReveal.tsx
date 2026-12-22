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
  ".page-article",
  ".page-main",
  ".section-nav",
  ".statement-card",
  ".vacancy",
  ".filters",
].join(",");

function hydrated(node: Element) {
  return Object.keys(node).some((key) => key.startsWith("__reactFiber$"));
}

function pageReady(main: HTMLElement) {
  if (main.querySelector(".loading-screen")) return false;
  const probe = main.querySelector("h1, h2, .page-hero, .section, .page-hero-inner");
  if (!probe || !hydrated(probe)) return false;
  return [...main.querySelectorAll(SELECTOR)].every(hydrated);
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
            entry.target.classList.add("in");
            io?.unobserve(entry.target);
          });
        },
        { threshold: 0, rootMargin: "80px 0px 80px 0px" },
      );

      const show = (node: HTMLElement) => {
        node.classList.add("in");
        io?.unobserve(node);
      };

      const inView = (node: HTMLElement) => {
        const rect = node.getBoundingClientRect();
        return rect.bottom > 0 && rect.top < window.innerHeight;
      };

      const arm = (node: HTMLElement) => {
        if (cancelled || seen.has(node) || pending.has(node) || node.closest(".hero")) return;
        if (node.classList.contains("in") || node.parentElement?.closest(".reveal.in")) return;
        if (!hydrated(node)) {
          pending.add(node);
          frame = requestAnimationFrame(() => {
            pending.delete(node);
            arm(node);
          });
          return;
        }
        seen.add(node);
        const parent = node.parentElement;
        if (!node.classList.contains("reveal")) {
          node.classList.add("reveal");
          if (parent) {
            const index = [...parent.children].filter((child) => child.classList.contains("reveal")).indexOf(node);
            node.style.transitionDelay = `${Math.min(Math.max(index, 0), 7) * 70}ms`;
          }
        }
        if (reduced || inView(node)) {
          show(node);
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
      if (!pageReady(main)) {
        frame = requestAnimationFrame(wait);
        return;
      }
      frame = requestAnimationFrame(() => {
        if (cancelled) return;
        if (!pageReady(main)) {
          wait();
          return;
        }
        start();
      });
    };

    frame = requestAnimationFrame(wait);

    return () => {
      cancelled = true;
      cancelAnimationFrame(frame);
      io?.disconnect();
      mo?.disconnect();
      main.querySelectorAll<HTMLElement>(".reveal:not(.in)").forEach((node) => node.classList.add("in"));
    };
  }, [pathname]);

  return null;
}
