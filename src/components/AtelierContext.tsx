"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import type { FlowerSlug } from "@/data/assets-manifest";
import { FLOWER_UNIVERSES, FLOWER_UNIVERSE_BY_SLUG } from "@/data/flowers";
import { soundscape } from "@/lib/soundscape";
import { PetalTapRipple } from "./PetalTapRipple";

interface AtelierContextValue {
  activeSlug: FlowerSlug;
  setActiveSlug: (slug: FlowerSlug) => void;
  activeIndex: number;
  totalUniverses: number;
  scrollToId: (id: string) => void;
  soundEnabled: boolean;
  soundActive: boolean;
  toggleSound: () => void;
  unlockSound: () => Promise<void>;
  playStormSfx: (slug: FlowerSlug) => void;
  playStemSfx: (slug: FlowerSlug) => void;
  playWrapSfx: (slug: FlowerSlug) => void;
}

const AtelierContext = createContext<AtelierContextValue | null>(null);

export function AtelierProvider({ children }: { children: React.ReactNode }) {
  const [activeSlug, setActiveSlug] = useState<FlowerSlug>("roses");
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [soundActive, setSoundActive] = useState(false);

  const activeSlugRef = useRef(activeSlug);
  const soundEnabledRef = useRef(soundEnabled);
  const soundActiveRef = useRef(soundActive);

  useEffect(() => {
    activeSlugRef.current = activeSlug;
    if (soundActiveRef.current) {
      soundscape.setUniverse(activeSlug);
    }
  }, [activeSlug]);

  useEffect(() => {
    soundEnabledRef.current = soundEnabled;
  }, [soundEnabled]);

  useEffect(() => {
    soundActiveRef.current = soundActive;
  }, [soundActive]);

  const unlockSound = useCallback(async () => {
    if (!soundEnabledRef.current || soundActiveRef.current) return;
    const started = await soundscape.start(activeSlugRef.current);
    if (started) {
      setSoundActive(true);
    }
  }, []);

  // Automatically unlock calming ambient audio on the user's first gesture
  useEffect(() => {
    const onFirstGesture = () => {
      if (soundEnabledRef.current && !soundActiveRef.current) {
        void unlockSound();
      }
    };
    window.addEventListener("pointerdown", onFirstGesture, { passive: true });
    window.addEventListener("keydown", onFirstGesture, { passive: true });
    return () => {
      window.removeEventListener("pointerdown", onFirstGesture);
      window.removeEventListener("keydown", onFirstGesture);
    };
  }, [unlockSound]);

  // Clean up Web Audio context on unmount
  useEffect(() => {
    return () => {
      soundscape.destroy();
    };
  }, []);

  const toggleSound = useCallback(() => {
    if (soundEnabledRef.current && soundActiveRef.current) {
      setSoundEnabled(false);
      setSoundActive(false);
      soundscape.stop();
    } else {
      setSoundEnabled(true);
      soundEnabledRef.current = true;
      void soundscape.start(activeSlugRef.current).then((started) => {
        if (started) setSoundActive(true);
      });
    }
  }, []);

  const playStormSfx = useCallback((slug: FlowerSlug) => {
    if (soundEnabledRef.current && soundActiveRef.current) {
      soundscape.playPetalStorm(slug);
    }
  }, []);

  const playStemSfx = useCallback((slug: FlowerSlug) => {
    if (soundEnabledRef.current && soundActiveRef.current) {
      soundscape.playStemAdd(slug);
    }
  }, []);

  const playWrapSfx = useCallback((slug: FlowerSlug) => {
    if (soundEnabledRef.current && soundActiveRef.current) {
      soundscape.playGiftWrap(slug);
    }
  }, []);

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
      soundEnabled,
      soundActive,
      toggleSound,
      unlockSound,
      playStormSfx,
      playStemSfx,
      playWrapSfx,
    }),
    [
      activeSlug,
      activeIndex,
      scrollToId,
      soundEnabled,
      soundActive,
      toggleSound,
      unlockSound,
      playStormSfx,
      playStemSfx,
      playWrapSfx,
    ],
  );

  const activePetalPaths = FLOWER_UNIVERSE_BY_SLUG[activeSlug].petalPaths;

  return (
    <AtelierContext.Provider value={value}>
      {children}
      <PetalTapRipple petalPaths={activePetalPaths} />
    </AtelierContext.Provider>
  );
}

export function useAtelier() {
  const ctx = useContext(AtelierContext);
  if (!ctx) {
    throw new Error("useAtelier must be used inside AtelierProvider");
  }
  return ctx;
}
