"use client";

import React, { useEffect, useState } from "react";
import { FLOWER_UNIVERSE_BY_SLUG } from "@/data/flowers";
import { useAtelier } from "./AtelierContext";

const DECORATIVE_NAV = [
  { id: "hero", label: "Universes" },
  { id: "collection", label: "Collection" },
  { id: "anatomy", label: "Anatomy" },
  { id: "bespoke", label: "Atelier" },
  { id: "finale", label: "Finale" },
];

export function Navbar() {
  const { activeSlug, totalUniverses, scrollToId } = useAtelier();
  const [scrolled, setScrolled] = useState(false);
  const activeUniverse = FLOWER_UNIVERSE_BY_SLUG[activeSlug];

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 40);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={`fixed top-0 inset-x-0 z-40 transition-all duration-500 ${
        scrolled
          ? "py-3.5 bg-obsidian/70 backdrop-blur-md border-b border-white/10 text-ivory"
          : "py-5 bg-transparent text-ivory"
      }`}
    >
      <div className="mx-auto max-w-7xl px-5 sm:px-8 flex items-center justify-between gap-4">
        <button
          type="button"
          onClick={() => scrollToId("hero")}
          className="font-serif text-3xl sm:text-[2rem] tracking-[-0.02em] font-medium lowercase leading-none hover:opacity-80 transition-opacity cursor-pointer"
        >
          bloom.
        </button>

        <nav className="hidden md:flex items-center gap-7" aria-label="Editorial chapters">
          {DECORATIVE_NAV.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => scrollToId(item.id)}
              className="font-mono text-[10px] uppercase tracking-[0.24em] text-ivory/65 hover:text-ivory transition-colors cursor-pointer"
            >
              {item.label}
            </button>
          ))}
        </nav>

        <div className="flex items-center gap-2.5">
          <span
            className="h-1.5 w-1.5 rounded-full transition-colors duration-500"
            style={{ backgroundColor: activeUniverse.themeAccent }}
          />
          <span className="font-mono text-xs tracking-[0.22em] text-ivory/90">
            {activeUniverse.index} / {String(totalUniverses).padStart(2, "0")}
          </span>
        </div>
      </div>
    </header>
  );
}
