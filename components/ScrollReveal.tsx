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

export function ScrollReveal() {
  const pathname = usePathname();

  useEffect(() => {
    const main = document.getElementById("content");
    if (!main) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const seen = new WeakSet<HTMLElement>();

    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("in");
          io.unobserve(entry.target);
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -8% 0px" },
    );

    const arm = (node: HTMLElement) => {
      if (seen.has(node) || node.closest(".hero")) return;
      if (node.classList.contains("reveal") || node.parentElement?.closest(".reveal")) return;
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
      io.observe(node);
    };

    const scan = (root: ParentNode) => {
      if (root instanceof HTMLElement && root.matches(SELECTOR)) arm(root);
      root.querySelectorAll<HTMLElement>(SELECTOR).forEach(arm);
    };

    scan(main);
    const mo = new MutationObserver((mutations) => {
      mutations.forEach((mutation) => {
        mutation.addedNodes.forEach((added) => {
          if (added instanceof HTMLElement) scan(added);
        });
      });
    });
    mo.observe(main, { childList: true, subtree: true });

    return () => {
      io.disconnect();
      mo.disconnect();
    };
  }, [pathname]);

  return null;
}
