"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

/**
 * Mobile-only bottom CTA. Appears once the hero CTA has scrolled away and hides again
 * when the final CTA is on screen, so there is never a duplicate button in view.
 */
export function StickyCta({ label, watchIds }: { label: string; watchIds: string[] }) {
  const [show, setShow] = useState(false);

  useEffect(() => {
    const els = watchIds.map((id) => document.getElementById(id)).filter((e): e is HTMLElement => !!e);
    if (els.length === 0 || !("IntersectionObserver" in window)) return;
    const visible = new Map<Element, boolean>();
    const io = new IntersectionObserver((entries) => {
      for (const e of entries) visible.set(e.target, e.isIntersecting);
      const anyVisible = [...visible.values()].some(Boolean);
      // Only show after the user has scrolled past the hero.
      setShow(!anyVisible && window.scrollY > 200);
    });
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [watchIds]);

  return (
    <div
      className={`fixed inset-x-0 bottom-0 z-20 border-t border-surface-2 bg-bg px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] transition-transform duration-300 md:hidden ${
        show ? "translate-y-0" : "pointer-events-none invisible translate-y-full"
      }`}
      aria-hidden={!show}
    >
      <Link
        href="/quiz"
        tabIndex={show ? 0 : -1}
        className="flex min-h-12 w-full items-center justify-center rounded-xl bg-lime text-base font-semibold text-on-lime"
      >
        {label} <span aria-hidden="true" className="ml-2">→</span>
      </Link>
    </div>
  );
}
