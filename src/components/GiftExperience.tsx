"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import gsap from "gsap";
import type { FlowerSlug } from "@/data/assets-manifest";
import { FLOWER_UNIVERSE_BY_SLUG } from "@/data/flowers";
import { STEM_SLOTS, WRAP_THEME_BY_ID } from "@/data/wrap-themes";
import { decodeGiftFromSearchParams } from "@/lib/gift-link";
import { soundscape } from "@/lib/soundscape";
import { PetalTapRipple } from "./PetalTapRipple";

const AMBIENT_PETAL_SLOTS = [
  { top: "10%", left: "6%", size: "w-10 sm:w-14", rot: -20 },
  { top: "16%", right: "8%", size: "w-12 sm:w-16", rot: 26 },
  { top: "42%", left: "4%", size: "w-10 sm:w-12", rot: 35 },
  { top: "50%", right: "5%", size: "w-12 sm:w-16", rot: -28 },
  { bottom: "18%", left: "10%", size: "w-10 sm:w-14", rot: 16 },
  { bottom: "14%", right: "10%", size: "w-12 sm:w-14", rot: -18 },
  { top: "28%", left: "16%", size: "w-9 sm:w-12", rot: 42 },
  { bottom: "32%", right: "14%", size: "w-9 sm:w-12", rot: -38 },
];

const REVEAL_BURST = [
  { x: -130, y: -110, r: -45 },
  { x: 135, y: -105, r: 50 },
  { x: -155, y: 10, r: -70 },
  { x: 155, y: 15, r: 65 },
  { x: -95, y: 110, r: -30 },
  { x: 100, y: 115, r: 35 },
  { x: 0, y: -150, r: 18 },
  { x: 65, y: -65, r: 78 },
];

export function GiftExperience({ routeSlug }: { routeSlug?: string }) {
  const searchParams = useSearchParams();
  const gift = useMemo(
    () => decodeGiftFromSearchParams(searchParams, routeSlug),
    [searchParams, routeSlug],
  );

  const [isOpened, setIsOpened] = useState(false);
  const [musicActive, setMusicActive] = useState(false);
  const [musicWanted, setMusicWanted] = useState(true);

  const rootRef = useRef<HTMLDivElement>(null);
  const revealRef = useRef<HTMLDivElement>(null);
  const veilRef = useRef<HTMLDivElement>(null);
  const giftStageRef = useRef<HTMLDivElement>(null);
  const openCtxRef = useRef<gsap.Context | null>(null);
  const revealCtxRef = useRef<gsap.Context | null>(null);
  const openTimerRef = useRef<number | null>(null);

  const focalSlug: FlowerSlug = gift.stems[0] ?? "roses";
  const focalUniverse = FLOWER_UNIVERSE_BY_SLUG[focalSlug];
  const wrapTheme = WRAP_THEME_BY_ID[gift.wrap];

  // Collect decorative petals across the distinct flower types in the bouquet
  const decorativePetals = useMemo(() => {
    const uniqueSlugs = Array.from(new Set(gift.stems));
    return AMBIENT_PETAL_SLOTS.map((slot, idx) => {
      const slug = uniqueSlugs[idx % uniqueSlugs.length] ?? focalSlug;
      const universe = FLOWER_UNIVERSE_BY_SLUG[slug];
      const petalPath = universe.petalPaths[idx % universe.petalPaths.length];
      return { ...slot, petalPath, key: `${slug}-${idx}` };
    });
  }, [gift.stems, focalSlug]);

  // Summarize flower stem counts for the dedication dossier
  const stemSummary = useMemo(() => {
    const counts = new Map<FlowerSlug, number>();
    gift.stems.forEach((s) => {
      counts.set(s, (counts.get(s) ?? 0) + 1);
    });
    return Array.from(counts.entries()).map(([slug, count]) => ({
      slug,
      count,
      title: FLOWER_UNIVERSE_BY_SLUG[slug].shortName,
      accent: FLOWER_UNIVERSE_BY_SLUG[slug].themeAccent,
    }));
  }, [gift.stems]);

  const giftTapPetals = useMemo(
    () => decorativePetals.map((item) => item.petalPath),
    [decorativePetals],
  );

  // Subtle pointer tilt on desktop gift stage
  useEffect(() => {
    if (!isOpened || typeof window === "undefined") return;
    if (!window.matchMedia("(pointer: fine)").matches) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const stage = giftStageRef.current;
    if (!stage) return;

    const rx = gsap.quickTo(stage, "rotation", { duration: 0.6, ease: "power3.out" });
    const px = gsap.quickTo(stage, "x", { duration: 0.6, ease: "power3.out" });
    const py = gsap.quickTo(stage, "y", { duration: 0.6, ease: "power3.out" });

    const onMove = (e: PointerEvent) => {
      const rect = stage.getBoundingClientRect();
      const nx = (e.clientX - rect.left) / rect.width - 0.5;
      const ny = (e.clientY - rect.top) / rect.height - 0.5;
      px(nx * 10);
      py(ny * 8);
      rx(nx * 2.2);
    };

    const onLeave = () => {
      px(0);
      py(0);
      rx(0);
    };

    stage.addEventListener("pointermove", onMove, { passive: true });
    stage.addEventListener("pointerleave", onLeave, { passive: true });
    return () => {
      stage.removeEventListener("pointermove", onMove);
      stage.removeEventListener("pointerleave", onLeave);
    };
  }, [isOpened]);

  const handleGiftBouquetTap = () => {
    if (!giftStageRef.current) return;
    if (musicActive) {
      soundscape.playStemAdd(focalSlug);
    }
    gsap.fromTo(
      giftStageRef.current,
      { scale: 1, rotation: 0 },
      {
        keyframes: [
          { scale: 1.03, rotation: -2, duration: 0.16, ease: "power2.out" },
          { scale: 1.01, rotation: 1.8, duration: 0.2, ease: "sine.inOut" },
          { scale: 1, rotation: 0, duration: 0.3, ease: "power2.out" },
        ],
        overwrite: "auto",
      },
    );
  };

  // Clean up romantic soundtrack and GSAP contexts on unmount
  useEffect(() => {
    return () => {
      if (openTimerRef.current !== null) {
        window.clearTimeout(openTimerRef.current);
      }
      openCtxRef.current?.revert();
      revealCtxRef.current?.revert();
      soundscape.destroy();
    };
  }, []);

  // Gentle floating animation for decorative petals
  useEffect(() => {
    if (!isOpened) return;
    const ctx = gsap.context(() => {
      const floaters = gsap.utils.toArray<HTMLElement>(".gift-ambient-petal");
      floaters.forEach((node, idx) => {
        gsap.to(node, {
          y: idx % 2 === 0 ? -14 : 14,
          x: idx % 3 === 0 ? 8 : -8,
          rotation: idx % 2 === 0 ? "+=9" : "-=9",
          duration: 3.6 + idx * 0.35,
          repeat: -1,
          yoyo: true,
          ease: "sine.inOut",
        });
      });
    }, rootRef);

    return () => ctx.revert();
  }, [isOpened]);

  const handleOpenGift = async (withMusic: boolean) => {
    setMusicWanted(withMusic);
    if (withMusic) {
      const started = await soundscape.startRomantic(focalSlug);
      setMusicActive(started);
    }

    openCtxRef.current?.revert();
    openCtxRef.current = gsap.context(() => {
      const tl = gsap.timeline({
        onComplete: () => {
          setIsOpened(true);
        },
      });

      if (veilRef.current) {
        tl.to(veilRef.current, {
          opacity: 0,
          scale: 1.03,
          duration: 0.65,
          ease: "power2.inOut",
        });
      }
    }, rootRef);

    // Run reveal entrance right after veil clears
    openTimerRef.current = window.setTimeout(() => {
      revealCtxRef.current?.revert();
      revealCtxRef.current = gsap.context(() => {
        gsap.fromTo(
          ".gift-reveal-bouquet",
          { y: 26, scale: 0.9, opacity: 0 },
          { y: 0, scale: 1, opacity: 1, duration: 0.95, ease: "power3.out" },
        );
        gsap.fromTo(
          ".gift-reveal-card",
          { y: 24, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.8, delay: 0.25, ease: "power3.out" },
        );

        const burst = gsap.utils.toArray<HTMLElement>(".gift-open-burst");
        gsap.fromTo(
          burst,
          { x: 0, y: 0, scale: 0.4, opacity: 0 },
          {
            x: (i) => REVEAL_BURST[i % REVEAL_BURST.length].x,
            y: (i) => REVEAL_BURST[i % REVEAL_BURST.length].y,
            rotation: (i) => REVEAL_BURST[i % REVEAL_BURST.length].r,
            scale: 1,
            opacity: 0.95,
            duration: 0.8,
            delay: 0.15,
            stagger: 0.03,
            ease: "power3.out",
          },
        );
        gsap.to(burst, {
          y: "+=30",
          opacity: 0,
          duration: 0.7,
          delay: 0.95,
          ease: "power1.in",
        });
      }, revealRef);
    }, 680);
  };

  const toggleMusic = () => {
    if (musicWanted && musicActive) {
      setMusicWanted(false);
      setMusicActive(false);
      soundscape.stop();
    } else {
      setMusicWanted(true);
      void soundscape.startRomantic(focalSlug).then((started) => {
        if (started) setMusicActive(true);
      });
    }
  };

  return (
    <div
      ref={rootRef}
      style={{
        background: `radial-gradient(circle at 46% 32%, ${wrapTheme.stageBg} 0%, ${wrapTheme.stageBgDeep} 62%, #10120F 100%)`,
      }}
      className="relative min-h-[100svh] w-full text-ivory overflow-hidden flex flex-col justify-between"
    >
      {/* Subtle Ambient Glow Harmonizing Bouquet Theme & Flowers */}
      <div
        className="pointer-events-none absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 h-[68svh] w-[68svh] rounded-full blur-3xl opacity-75"
        style={{ backgroundColor: wrapTheme.stageGlow }}
      />
      <div
        className="pointer-events-none absolute top-1/2 left-1/3 -translate-x-1/2 -translate-y-1/2 h-[44svh] w-[44svh] rounded-full blur-3xl opacity-55"
        style={{ backgroundColor: focalUniverse.themeGlow }}
      />

      {/* Minimalist Top Bar (Matches Main BLOOM Website) */}
      <header className="relative z-30 w-full px-4 sm:px-8 py-4 sm:py-5 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2.5 sm:gap-4 min-w-0">
          <Link
            href="/"
            className="font-serif text-2xl sm:text-3xl tracking-[-0.02em] lowercase text-ivory hover:opacity-80 transition-opacity shrink-0"
          >
            bloom.
          </Link>

          <Link
            href="/"
            className="inline-flex items-center gap-1.5 rounded-full border border-white/25 bg-black/25 backdrop-blur-xs px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.16em] text-ivory/95 hover:bg-white/15 transition-colors shrink-0"
          >
            <span aria-hidden="true">←</span>
            <span>Main Menu</span>
          </Link>
        </div>

        <button
          type="button"
          onClick={toggleMusic}
          className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-black/25 backdrop-blur-xs px-3 sm:px-3.5 py-1.5 font-mono text-[10px] uppercase tracking-[0.18em] text-ivory/95 hover:bg-white/15 transition-colors shrink-0 cursor-pointer"
        >
          <span className="flex items-end gap-[2px] h-3" aria-hidden="true">
            <span
              className={`w-[2px] rounded-full bg-ivory transition-all duration-300 ${
                musicActive ? "h-2.5 animate-pulse" : "h-1 opacity-50"
              }`}
            />
            <span
              className={`w-[2px] rounded-full bg-ivory transition-all duration-300 ${
                musicActive ? "h-3 animate-pulse [animation-delay:180ms]" : "h-1.5 opacity-50"
              }`}
            />
            <span
              className={`w-[2px] rounded-full bg-ivory transition-all duration-300 ${
                musicActive ? "h-1.5 animate-pulse [animation-delay:340ms]" : "h-0.5 opacity-50"
              }`}
            />
          </span>
          <span className="hidden sm:inline">
            {musicActive ? "Music On" : "Play Music"}
          </span>
          <span className="sm:hidden">
            {musicActive ? "On" : "Music"}
          </span>
        </button>
      </header>

      {/* Opening Invitation Veil (Before Recipient Unwraps) */}
      {!isOpened && (
        <div
          ref={veilRef}
          className="fixed inset-0 z-40 flex items-center justify-center px-5 bg-[#131512]/88 backdrop-blur-md"
        >
          <div className="max-w-md w-full rounded-[2rem] border border-white/15 bg-ivory text-ink p-8 sm:p-10 text-center space-y-6 shadow-[0_32px_90px_rgba(0,0,0,0.5)]">
            <div className="font-mono text-[10px] uppercase tracking-[0.28em] text-moss">
              bloom. Private Delivery
            </div>

            <div
              className="mx-auto h-14 w-14 rounded-full text-ivory flex items-center justify-center font-serif italic text-xl shadow-inner"
              style={{ backgroundColor: wrapTheme.stageBg }}
            >
              b.
            </div>

            <div className="space-y-2 min-w-0">
              <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-sage">
                A bespoke bouquet for
              </p>
              <h1 className="font-serif italic text-4xl sm:text-5xl text-ink break-words [overflow-wrap:anywhere]">
                {gift.to}
              </h1>
              <p className="text-sm text-sage pt-1 break-words [overflow-wrap:anywhere]">
                Hand-tied with care by{" "}
                <span className="font-medium text-ink">{gift.from}</span>
              </p>
            </div>

            <div className="space-y-3 pt-2">
              <button
                type="button"
                onClick={() => void handleOpenGift(true)}
                className="w-full rounded-full bg-ink py-4 px-6 font-mono text-[11px] uppercase tracking-[0.22em] text-ivory hover:bg-moss transition-colors cursor-pointer"
              >
                Open Your Bouquet & Play Music
              </button>
              <button
                type="button"
                onClick={() => void handleOpenGift(false)}
                className="font-mono text-[10px] uppercase tracking-[0.22em] text-sage hover:text-ink transition-colors cursor-pointer"
              >
                Open silently
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Decorative Floating Petals Around the Stage */}
      {isOpened && (
        <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-10 overflow-hidden">
          {decorativePetals.map((p) => (
            <img
              key={p.key}
              src={p.petalPath}
              alt=""
              className={`gift-ambient-petal absolute ${p.size} h-auto object-contain opacity-80 drop-shadow-[0_14px_22px_rgba(0,0,0,0.35)]`}
              style={{
                top: p.top,
                left: p.left,
                right: p.right,
                bottom: p.bottom,
                transform: `rotate(${p.rot}deg)`,
                willChange: "transform",
              }}
            />
          ))}
        </div>
      )}

      {/* Main Single-Page Gift Presentation */}
      <main
        ref={revealRef}
        className="relative z-20 flex-1 mx-auto max-w-6xl w-full px-4 sm:px-8 py-4 sm:py-10 flex items-center justify-center min-w-0"
      >
        <div className="w-full grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 lg:gap-12 items-center min-w-0">
          {/* Wrapped Bouquet Visual Stage */}
          <div className="lg:col-span-6 min-w-0 flex items-center justify-center">
            <div
              ref={giftStageRef}
              onClick={handleGiftBouquetTap}
              style={{
                background: `radial-gradient(circle at 50% 42%, ${wrapTheme.stageBg}cc 0%, ${wrapTheme.stageBgDeep}dd 85%)`,
                willChange: "transform",
              }}
              className="gift-reveal-bouquet relative h-[410px] sm:h-[500px] w-full max-w-[460px] rounded-[2rem] border border-white/15 backdrop-blur-xs flex items-center justify-center overflow-hidden p-6 shadow-[0_32px_80px_rgba(0,0,0,0.42)] cursor-pointer"
            >
              {/* Opening Petal Burst */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 z-30 flex items-center justify-center"
              >
                {decorativePetals.slice(0, REVEAL_BURST.length).map((p, idx) => (
                  <img
                    key={`open-burst-${idx}`}
                    src={p.petalPath}
                    alt=""
                    className="gift-open-burst absolute w-10 sm:w-14 h-auto object-contain opacity-0"
                  />
                ))}
              </div>

              {/* Back Wrapping Paper Cone */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 flex items-end justify-center pb-7"
              >
                <div
                  className="w-56 sm:w-68 h-64 sm:h-76 rounded-t-[3rem] shadow-2xl"
                  style={{
                    backgroundColor: wrapTheme.paperInner,
                    clipPath: "polygon(12% 0%, 88% 0%, 66% 100%, 34% 100%)",
                  }}
                />
              </div>

              {/* Composed Flower Stems */}
              <div className="relative z-10 flex items-center justify-center h-[290px] sm:h-[360px] w-full -translate-y-6">
                {gift.stems.map((slug, idx) => {
                  const slot = STEM_SLOTS[idx % STEM_SLOTS.length];
                  const flower = FLOWER_UNIVERSE_BY_SLUG[slug];
                  return (
                    <img
                      key={`${slug}-${idx}`}
                      src={flower.flower.path}
                      alt={flower.shortName}
                      className="absolute h-[230px] sm:h-[300px] w-auto object-contain drop-shadow-[0_18px_26px_rgba(0,0,0,0.4)]"
                      style={{
                        zIndex: 10 + idx,
                        transform: `translate(${slot.offsetX}px, ${slot.offsetY}px) rotate(${slot.angle}deg) scale(${slot.scale})`,
                      }}
                    />
                  );
                })}
              </div>

              {/* Front Wrapping Folds */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 z-20 flex items-end justify-center pb-7"
              >
                <div className="relative w-64 sm:w-76 h-48 sm:h-56 flex items-end justify-center">
                  <div
                    className="absolute bottom-0 left-3 w-36 sm:w-44 h-44 sm:h-52 shadow-xl"
                    style={{
                      backgroundColor: wrapTheme.paperOuter,
                      clipPath: "polygon(0% 10%, 92% 30%, 68% 100%, 28% 100%)",
                      transform: "rotate(-7deg)",
                    }}
                  />
                  <div
                    className="absolute bottom-0 right-3 w-36 sm:w-44 h-44 sm:h-52 shadow-xl"
                    style={{
                      backgroundColor: wrapTheme.paperOuter,
                      clipPath: "polygon(8% 30%, 100% 10%, 72% 100%, 32% 100%)",
                      transform: "rotate(7deg)",
                    }}
                  />
                  <div
                    className="absolute bottom-0 w-36 sm:w-44 h-36 sm:h-40 shadow-2xl"
                    style={{
                      backgroundColor: wrapTheme.paperFront,
                      clipPath: "polygon(6% 12%, 94% 12%, 72% 100%, 28% 100%)",
                    }}
                  />
                </div>
              </div>

              {/* Satin Ribbon Bow */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute bottom-14 sm:bottom-16 z-30 flex flex-col items-center"
              >
                <div
                  className="h-4 w-32 sm:w-36 rounded-full shadow-md"
                  style={{ backgroundColor: wrapTheme.ribbon }}
                />
                <div className="-mt-3 flex items-center justify-center">
                  <div
                    className="h-6 w-8 rounded-full -mr-1 rotate-[-22deg] shadow-sm"
                    style={{
                      backgroundColor: wrapTheme.ribbon,
                      border: `1px solid ${wrapTheme.ribbonAccent}`,
                    }}
                  />
                  <div
                    className="h-4 w-4 rounded-full z-10 shadow"
                    style={{ backgroundColor: wrapTheme.ribbonAccent }}
                  />
                  <div
                    className="h-6 w-8 rounded-full -ml-1 rotate-[22deg] shadow-sm"
                    style={{
                      backgroundColor: wrapTheme.ribbon,
                      border: `1px solid ${wrapTheme.ribbonAccent}`,
                    }}
                  />
                </div>
              </div>

              {/* Gift Tag */}
              <div className="pointer-events-none absolute bottom-5 right-5 sm:right-10 z-30 -rotate-4">
                <div
                  className="rounded-lg px-3.5 py-2 shadow-xl border border-black/10"
                  style={{ backgroundColor: wrapTheme.tagBg, color: wrapTheme.tagInk }}
                >
                  <div className="font-mono text-[8px] uppercase tracking-[0.22em] opacity-65">
                    bloom. atelier
                  </div>
                  <div className="font-serif italic text-base sm:text-lg leading-tight">
                    Wrapped with love.
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Dedication & Letterpress Card */}
          <div className="lg:col-span-6 min-w-0">
            <div className="gift-reveal-card w-full min-w-0 rounded-[1.75rem] sm:rounded-[2rem] border border-white/15 bg-ivory text-ink p-5 sm:p-10 space-y-5 sm:space-y-6 shadow-[0_28px_70px_rgba(0,0,0,0.35)]">
              <div className="flex items-center justify-between gap-2 border-b border-ink/10 pb-4">
                <span className="font-mono text-[10px] uppercase tracking-[0.22em] text-moss">
                  Bespoke Floral Dedication
                </span>
                <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-sage shrink-0">
                  {wrapTheme.label}
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 min-w-0">
                <div className="min-w-0">
                  <div className="font-mono text-[10px] uppercase tracking-[0.2em] text-sage">
                    For
                  </div>
                  <h1 className="font-serif italic text-3xl sm:text-4xl text-ink mt-0.5 break-words [overflow-wrap:anywhere]">
                    {gift.to}
                  </h1>
                </div>
                <div className="min-w-0">
                  <div className="font-mono text-[10px] uppercase tracking-[0.2em] text-sage">
                    From
                  </div>
                  <p className="font-serif text-2xl sm:text-3xl text-ink mt-1 break-words [overflow-wrap:anywhere]">
                    {gift.from}
                  </p>
                </div>
              </div>

              <div className="w-full min-w-0 rounded-2xl border border-ink/10 bg-linen/70 p-4 sm:p-6 overflow-hidden">
                <div className="font-mono text-[10px] uppercase tracking-[0.22em] text-moss mb-2">
                  Personal Note
                </div>
                <p className="font-serif italic text-lg sm:text-2xl leading-relaxed text-ink whitespace-pre-wrap break-words [overflow-wrap:anywhere]">
                  &ldquo;
                  {gift.note ||
                    "Every stem was chosen in quiet affection—may your days bloom gently with warmth and light."}
                  &rdquo;
                </p>
              </div>

              <div className="space-y-2.5 pt-1">
                <div className="font-mono text-[10px] uppercase tracking-[0.2em] text-sage">
                  Stems in This Arrangement ({gift.stems.length})
                </div>
                <div className="flex flex-wrap gap-2">
                  {stemSummary.map((item) => (
                    <span
                      key={item.slug}
                      className="inline-flex items-center gap-2 rounded-full border border-ink/12 bg-linen/80 px-3 py-1 text-xs text-ink"
                    >
                      <span
                        className="h-2 w-2 rounded-full"
                        style={{ backgroundColor: item.accent }}
                      />
                      <span>
                        {item.count}× {item.title}
                      </span>
                    </span>
                  ))}
                </div>
              </div>

              <div className="pt-2 border-t border-ink/10 flex flex-wrap items-center justify-between gap-3">
                <Link
                  href="/"
                  className="inline-flex items-center gap-2 rounded-full bg-ink px-5 py-2.5 font-mono text-[10px] uppercase tracking-[0.2em] text-ivory hover:bg-moss transition-colors"
                >
                  <span>Explore bloom. Main Menu</span>
                  <span aria-hidden="true">→</span>
                </Link>
                <Link
                  href="/#bespoke"
                  className="font-mono text-[10px] uppercase tracking-[0.18em] text-moss underline underline-offset-4 hover:text-ink transition-colors"
                >
                  Craft Your Own Bouquet
                </Link>
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* Minimalist Gift Footer */}
      <footer className="relative z-20 px-4 sm:px-8 py-5 flex flex-col sm:flex-row items-center justify-between gap-3 border-t border-white/10 text-ivory/80">
        <span className="font-serif italic text-lg">Good things grow with love.</span>
        <Link
          href="/"
          className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-black/20 px-4 py-2 font-mono text-[10px] uppercase tracking-[0.2em] text-ivory hover:bg-white/15 transition-colors"
        >
          <span>← Back to Main Website</span>
        </Link>
      </footer>

      {isOpened && <PetalTapRipple petalPaths={giftTapPetals} />}
    </div>
  );
}
