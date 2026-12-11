"use client";

import { useEffect, useRef, type ReactNode } from "react";

/**
 * Apparition douce à l'entrée dans l'écran (IntersectionObserver, jamais d'écouteur scroll),
 * sur ordinateur seulement (voir globals.css). Sur téléphone, sans JS ou avec « réduire les
 * animations », le contenu est simplement visible. Ce qui est déjà à l'écran au chargement
 * s'affiche tout de suite, sans attendre.
 */
export function Reveal({ children, delay = 0, className = "", as: Tag = "div" }: { children: ReactNode; delay?: number; className?: string; as?: "div" | "li" | "section" }) {
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    if (r.top < window.innerHeight && r.bottom > 0) {
      el.classList.add("is-visible");
      document.documentElement.classList.add("js-reveal");
      return;
    }
    document.documentElement.classList.add("js-reveal");
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          el.classList.add("is-visible");
          io.disconnect();
        }
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.12 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return (
    <Tag ref={ref as never} className={`reveal ${className}`} style={{ ["--reveal-delay" as string]: `${delay}ms` }}>
      {children}
    </Tag>
  );
}
