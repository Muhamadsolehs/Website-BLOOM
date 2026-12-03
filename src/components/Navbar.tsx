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
  const {
    activeSlug,
    totalUniverses,
    scrollToId,
    soundEnabled,
    soundActive,
    toggleSound,
  } = useAtelier();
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
      <div className="mx-auto max-w-7xl px-4 sm:px-8 flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => scrollToId("hero")}
          className="font-serif text-2xl sm:text-[2rem] tracking-[-0.02em] font-medium lowercase leading-none hover:opacity-80 transition-opacity cursor-pointer"
        >
          bloom.
        </button>

        <nav className="hidden md:flex items-center md:gap-5 lg:gap-7" aria-label="Editorial chapters">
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

        <div className="flex items-center gap-4">
          <button
            type="button"
            onClick={toggleSound}
            aria-label={soundEnabled && soundActive ? "Mute ambient sound" : "Enable calming ambient sound"}
            className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-black/15 backdrop-blur-xs px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.18em] text-ivory/85 hover:bg-white/15 transition-colors cursor-pointer"
          >
            <span className="flex items-end gap-[2px] h-3" aria-hidden="true">
              <span
                className={`w-[2px] rounded-full bg-ivory transition-all duration-300 ${
                  soundActive ? "h-2.5 animate-pulse" : soundEnabled ? "h-1.5 opacity-60" : "h-0.5 opacity-35"
                }`}
              />
              <span
                className={`w-[2px] rounded-full bg-ivory transition-all duration-300 ${
                  soundActive ? "h-3 animate-pulse [animation-delay:180ms]" : soundEnabled ? "h-2 opacity-60" : "h-0.5 opacity-35"
                }`}
              />
              <span
                className={`w-[2px] rounded-full bg-ivory transition-all duration-300 ${
                  soundActive ? "h-1.5 animate-pulse [animation-delay:340ms]" : soundEnabled ? "h-1 opacity-60" : "h-0.5 opacity-35"
                }`}
              />
            </span>
            <span className="hidden sm:inline">
              {soundActive ? "Sound On" : soundEnabled ? "Tap for Sound" : "Muted"}
            </span>
          </button>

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
      </div>
    </header>
  );
}
