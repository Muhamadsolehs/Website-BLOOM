"use client";

import React, { createContext, useCallback, useContext, useMemo, useState } from "react";
import type { FlowerSlug } from "@/data/assets-manifest";
import { FLOWER_UNIVERSES, FLOWER_UNIVERSE_BY_SLUG } from "@/data/flowers";

interface AtelierContextValue {
  activeSlug: FlowerSlug;
  setActiveSlug: (slug: FlowerSlug) => void;
  activeIndex: number;
  totalUniverses: number;
  scrollToId: (id: string) => void;
}

const AtelierContext = createContext<AtelierContextValue | null>(null);

export function AtelierProvider({ children }: { children: React.ReactNode }) {
  const [activeSlug, setActiveSlug] = useState<FlowerSlug>("roses");

  const activeIndex = useMemo(
    () => FLOWER_UNIVERSES.findIndex((item) => item.slug === activeSlug),
    [activeSlug],
  );

  const scrollToId = useCallback((id: string) => {
    const target = document.getElementById(id);
    if (!target) return;
    target.scrollIntoView({ behavior: "smooth", block: "start" });
  }, []);

  const value = useMemo<AtelierContextValue>(
    () => ({
      activeSlug,
      setActiveSlug,
      activeIndex: activeIndex >= 0 ? activeIndex : 0,
      totalUniverses: FLOWER_UNIVERSES.length,
      scrollToId,
    }),
    [activeSlug, activeIndex, scrollToId],
  );

  void FLOWER_UNIVERSE_BY_SLUG;

  return <AtelierContext.Provider value={value}>{children}</AtelierContext.Provider>;
}

export function useAtelier() {
  const ctx = useContext(AtelierContext);
  if (!ctx) {
    throw new Error("useAtelier must be used inside AtelierProvider");
  }
  return ctx;
}
