"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import gsap from "gsap";
import { Draggable } from "gsap/Draggable";
import type { FlowerSlug } from "@/data/assets-manifest";
import { FLOWER_UNIVERSES, FLOWER_UNIVERSE_BY_SLUG } from "@/data/flowers";
import { useAtelier } from "./AtelierContext";

gsap.registerPlugin(Draggable);

interface StormSpriteSpec {
  layer: "back" | "mid" | "fg";
  yStartPct: number;
  yEndPct: number;
  sizeClass: string;
  delay: number;
  duration: number;
  rotDelta: number;
  blurClass: string;
}

const STORM_SPRITES: StormSpriteSpec[] = [
  // Back parallax layer (smaller, slower, soft focus)
  { layer: "back", yStartPct: 8, yEndPct: 22, sizeClass: "w-10 sm:w-14", delay: 0.04, duration: 1.32, rotDelta: 240, blurClass: "blur-[1px] opacity-75" },
  { layer: "back", yStartPct: 26, yEndPct: 16, sizeClass: "w-12 sm:w-14", delay: 0.1, duration: 1.28, rotDelta: -210, blurClass: "blur-[1px] opacity-70" },
  { layer: "back", yStartPct: 44, yEndPct: 58, sizeClass: "w-10 sm:w-12", delay: 0.06, duration: 1.36, rotDelta: 280, blurClass: "blur-[1px] opacity-75" },
  { layer: "back", yStartPct: 64, yEndPct: 48, sizeClass: "w-12 sm:w-16", delay: 0.14, duration: 1.26, rotDelta: -260, blurClass: "blur-[1px] opacity-70" },
  { layer: "back", yStartPct: 80, yEndPct: 68, sizeClass: "w-10 sm:w-14", delay: 0.08, duration: 1.34, rotDelta: 195, blurClass: "blur-[1px] opacity-75" },
  { layer: "back", yStartPct: 18, yEndPct: 35, sizeClass: "w-12 sm:w-14", delay: 0.18, duration: 1.24, rotDelta: -300, blurClass: "blur-[1px] opacity-70" },
  { layer: "back", yStartPct: 56, yEndPct: 74, sizeClass: "w-10 sm:w-14", delay: 0.16, duration: 1.28, rotDelta: 220, blurClass: "blur-[1px] opacity-75" },

  // Mid parallax layer (crisp main density)
  { layer: "mid", yStartPct: 12, yEndPct: 28, sizeClass: "w-16 sm:w-22", delay: 0.08, duration: 1.12, rotDelta: 340, blurClass: "" },
  { layer: "mid", yStartPct: 30, yEndPct: 18, sizeClass: "w-18 sm:w-24", delay: 0.14, duration: 1.08, rotDelta: -320, blurClass: "" },
  { layer: "mid", yStartPct: 48, yEndPct: 34, sizeClass: "w-16 sm:w-22", delay: 0.05, duration: 1.16, rotDelta: 380, blurClass: "" },
  { layer: "mid", yStartPct: 62, yEndPct: 78, sizeClass: "w-18 sm:w-24", delay: 0.12, duration: 1.1, rotDelta: -350, blurClass: "" },
  { layer: "mid", yStartPct: 78, yEndPct: 58, sizeClass: "w-16 sm:w-22", delay: 0.18, duration: 1.08, rotDelta: 290, blurClass: "" },
  { layer: "mid", yStartPct: 22, yEndPct: 44, sizeClass: "w-20 sm:w-24", delay: 0.2, duration: 1.06, rotDelta: -390, blurClass: "" },
  { layer: "mid", yStartPct: 52, yEndPct: 66, sizeClass: "w-16 sm:w-20", delay: 0.24, duration: 1.04, rotDelta: 310, blurClass: "" },
  { layer: "mid", yStartPct: 38, yEndPct: 54, sizeClass: "w-18 sm:w-24", delay: 0.16, duration: 1.12, rotDelta: -280, blurClass: "" },

  // Foreground parallax layer (large close-up petals sweeping fast)
  { layer: "fg", yStartPct: 14, yEndPct: 36, sizeClass: "w-24 sm:w-34", delay: 0.14, duration: 0.92, rotDelta: 420, blurClass: "" },
  { layer: "fg", yStartPct: 36, yEndPct: 20, sizeClass: "w-28 sm:w-36", delay: 0.2, duration: 0.9, rotDelta: -410, blurClass: "" },
  { layer: "fg", yStartPct: 54, yEndPct: 72, sizeClass: "w-24 sm:w-32", delay: 0.18, duration: 0.94, rotDelta: 360, blurClass: "" },
  { layer: "fg", yStartPct: 70, yEndPct: 48, sizeClass: "w-26 sm:w-36", delay: 0.24, duration: 0.88, rotDelta: -450, blurClass: "" },
  { layer: "fg", yStartPct: 28, yEndPct: 52, sizeClass: "w-24 sm:w-32", delay: 0.26, duration: 0.9, rotDelta: 390, blurClass: "" },
  { layer: "fg", yStartPct: 64, yEndPct: 82, sizeClass: "w-24 sm:w-34", delay: 0.22, duration: 0.92, rotDelta: -370, blurClass: "" },
];

const RESTING_ACCENT_POSITIONS = [
  { top: "16%", left: "10%", rotate: -22, size: "w-12 sm:w-16" },
  { top: "20%", right: "11%", rotate: 28, size: "w-14 sm:w-20" },
  { bottom: "20%", left: "12%", rotate: 18, size: "w-12 sm:w-16" },
  { bottom: "22%", right: "10%", rotate: -26, size: "w-14 sm:w-18" },
];

export function HeroSection() {
  const { activeSlug, setActiveSlug, scrollToId, unlockSound, playStormSfx, playStemSfx } =
    useAtelier();
  const [introVisible, setIntroVisible] = useState(true);
  const [stormSlug, setStormSlug] = useState<FlowerSlug>("roses");
  const [isLocked, setIsLocked] = useState(false);

  const heroRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const dragProxyRef = useRef<HTMLDivElement>(null);
  const bouquetImgRef = useRef<HTMLImageElement>(null);
  const bouquetParallaxRef = useRef<HTMLDivElement>(null);
  const backdropTitleRef = useRef<HTMLDivElement>(null);
  const stormLayerRef = useRef<HTMLDivElement>(null);
  const introOverlayRef = useRef<HTMLDivElement>(null);

  const isTransitioningRef = useRef(false);
  const activeSlugRef = useRef<FlowerSlug>(activeSlug);
  const stormCtxRef = useRef<gsap.Context | null>(null);

  useEffect(() => {
    activeSlugRef.current = activeSlug;
  }, [activeSlug]);

  const activeUniverse = FLOWER_UNIVERSE_BY_SLUG[activeSlug];
  const stormUniverse = FLOWER_UNIVERSE_BY_SLUG[stormSlug];

  // Brief 2.3s cinematic opening intro curtain transitioning to bloom.
  useEffect(() => {
    if (!introVisible) return;
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        onComplete: () => setIntroVisible(false),
      });

      tl.from(".intro-kicker", {
        y: 16,
        opacity: 0,
        duration: 0.55,
        ease: "power2.out",
      })
        .from(
          ".intro-wordmark",
          {
            y: 28,
            opacity: 0,
            scale: 0.94,
            duration: 0.7,
            ease: "power3.out",
          },
          "-=0.25",
        )
        .to(".intro-wordmark", {
          letterSpacing: "0.04em",
          duration: 0.55,
          ease: "power2.inOut",
        })
        .to(introOverlayRef.current, {
          opacity: 0,
          yPercent: -4,
          duration: 0.65,
          ease: "power3.inOut",
        });
    }, introOverlayRef);

    return () => ctx.revert();
  }, [introVisible]);

  // Ambient floating motion for resting accent petals
  useEffect(() => {
    const ctx = gsap.context(() => {
      const restingNodes = gsap.utils.toArray<HTMLElement>(".hero-resting-petal");
      restingNodes.forEach((node, idx) => {
        gsap.to(node, {
          y: idx % 2 === 0 ? -10 : 10,
          rotation: idx % 2 === 0 ? "+=7" : "-=7",
          duration: 3.2 + idx * 0.4,
          repeat: -1,
          yoyo: true,
          ease: "sine.inOut",
        });
      });
    }, stageRef);

    return () => ctx.revert();
  }, [activeSlug]);

  // Signature Petal Storm Transition (1.45s, locked to prevent overlapping triggers)
  const triggerUniverseTransition = useCallback(
    (targetIndexOrDirection: number | "next" | "prev") => {
      if (isTransitioningRef.current) return;

      const currentIdx = FLOWER_UNIVERSES.findIndex(
        (u) => u.slug === activeSlugRef.current,
      );
      const total = FLOWER_UNIVERSES.length;

      let nextIdx: number;
      let direction: 1 | -1;

      if (targetIndexOrDirection === "next") {
        nextIdx = (currentIdx + 1) % total;
        direction = 1;
      } else if (targetIndexOrDirection === "prev") {
        nextIdx = (currentIdx - 1 + total) % total;
        direction = -1;
      } else {
        if (targetIndexOrDirection === currentIdx) return;
        nextIdx = ((targetIndexOrDirection % total) + total) % total;
        direction = targetIndexOrDirection > currentIdx ? 1 : -1;
      }

      const outgoingUniverse = FLOWER_UNIVERSES[currentIdx];
      const incomingUniverse = FLOWER_UNIVERSES[nextIdx];

      isTransitioningRef.current = true;
      setIsLocked(true);
      setStormSlug(outgoingUniverse.slug);
      playStormSfx(incomingUniverse.slug);

      stormCtxRef.current?.revert();

      stormCtxRef.current = gsap.context(() => {
        const sprites = gsap.utils.toArray<HTMLElement>(".storm-petal-sprite");
        const startX = direction === 1 ? -22 : 122;
        const endX = direction === 1 ? 122 : -22;

        const tl = gsap.timeline({
          onComplete: () => {
            gsap.set(sprites, { opacity: 0, clearProps: "transform" });
            isTransitioningRef.current = false;
            setIsLocked(false);
          },
        });

        // 1. Scale up outgoing bouquet & pull toward storm origin
        if (bouquetImgRef.current) {
          tl.to(
            bouquetImgRef.current,
            {
              scale: 1.15,
              x: -direction * 48,
              rotation: -direction * 5,
              opacity: 0,
              duration: 0.56,
              ease: "power2.in",
            },
            0,
          );
        }

        if (backdropTitleRef.current) {
          tl.to(
            backdropTitleRef.current,
            {
              opacity: 0,
              scale: 1.06,
              duration: 0.45,
              ease: "power2.in",
            },
            0.05,
          );
        }

        // 2. 3-Layer Parallax Petal Storm sweeps across the frame
        sprites.forEach((sprite, idx) => {
          const spec = STORM_SPRITES[idx % STORM_SPRITES.length];
          gsap.set(sprite, {
            left: `${startX}vw`,
            top: `${spec.yStartPct}vh`,
            x: 0,
            y: 0,
            rotation: (idx * 37) % 180,
            scale: spec.layer === "fg" ? 1.25 : spec.layer === "mid" ? 1 : 0.78,
            opacity: 0,
          });

          tl.to(
            sprite,
            {
              opacity: spec.layer === "back" ? 0.78 : 0.98,
              duration: 0.16,
              ease: "power1.out",
            },
            spec.delay,
          );

          tl.to(
            sprite,
            {
              left: `${endX}vw`,
              top: `${spec.yEndPct}vh`,
              rotation: `+=${direction * spec.rotDelta}`,
              duration: spec.duration,
              ease: "power2.inOut",
            },
            spec.delay,
          );

          tl.to(
            sprite,
            {
              opacity: 0,
              duration: 0.22,
              ease: "power1.in",
            },
            spec.delay + spec.duration - 0.22,
          );
        });

        // 3. Mid-storm swap theme background & active universe
        if (heroRef.current) {
          tl.to(
            heroRef.current,
            {
              backgroundColor: incomingUniverse.themeBg,
              duration: 0.65,
              ease: "power2.inOut",
            },
            0.46,
          );
        }

        tl.call(
          () => {
            setActiveSlug(incomingUniverse.slug);
          },
          undefined,
          0.6,
        );

        // 4. Incoming bouquet glides in from opposite side
        if (bouquetImgRef.current) {
          tl.fromTo(
            bouquetImgRef.current,
            {
              x: direction * 240,
              scale: 0.86,
              rotation: direction * 6,
              opacity: 0,
            },
            {
              x: 0,
              scale: 1,
              rotation: 0,
              opacity: 1,
              duration: 0.76,
              ease: "power3.out",
            },
            0.68,
          );
        }

        if (backdropTitleRef.current) {
          tl.fromTo(
            backdropTitleRef.current,
            { opacity: 0, scale: 0.95, x: direction * 40 },
            { opacity: 1, scale: 1, x: 0, duration: 0.72, ease: "power3.out" },
            0.7,
          );
        }
      }, heroRef);
    },
    [setActiveSlug, playStormSfx],
  );

  // Clean up any active storm timeline on unmount
  useEffect(() => {
    return () => {
      stormCtxRef.current?.revert();
    };
  }, []);

  // GSAP Draggable swipe / drag handler (compatible with vertical page scroll)
  useEffect(() => {
    if (!dragProxyRef.current || !stageRef.current) return;
    const instances = Draggable.create(dragProxyRef.current, {
      type: "x",
      trigger: stageRef.current,
      allowNativeTouchScrolling: true,
      lockAxis: true,
      minimumMovement: 14,
      onDragEnd() {
        const deltaX = this.x;
        gsap.set(this.target, { x: 0 });
        if (Math.abs(deltaX) > 45) {
          triggerUniverseTransition(deltaX < 0 ? "next" : "prev");
        }
      },
    });

    return () => {
      instances.forEach((inst) => inst.kill());
    };
  }, [triggerUniverseTransition]);

  // Keyboard ArrowLeft / ArrowRight navigation
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === "INPUT" || target.tagName === "TEXTAREA")) {
        return;
      }
      if (e.key === "ArrowRight") {
        triggerUniverseTransition("next");
      } else if (e.key === "ArrowLeft") {
        triggerUniverseTransition("prev");
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [triggerUniverseTransition]);

  // Lightweight GPU pointer parallax on desktop (pointer: fine)
  useEffect(() => {
    if (typeof window === "undefined") return;
    if (!window.matchMedia("(pointer: fine)").matches) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const stage = stageRef.current;
    const bouquetWrap = bouquetParallaxRef.current;
    const titleWrap = backdropTitleRef.current;
    if (!stage || !bouquetWrap || !titleWrap) return;

    const bx = gsap.quickTo(bouquetWrap, "x", { duration: 0.65, ease: "power3.out" });
    const by = gsap.quickTo(bouquetWrap, "y", { duration: 0.65, ease: "power3.out" });
    const brot = gsap.quickTo(bouquetWrap, "rotation", { duration: 0.75, ease: "power3.out" });
    const tx = gsap.quickTo(titleWrap, "x", { duration: 0.85, ease: "power3.out" });
    const ty = gsap.quickTo(titleWrap, "y", { duration: 0.85, ease: "power3.out" });

    const onMove = (e: PointerEvent) => {
      if (isTransitioningRef.current) return;
      const rect = stage.getBoundingClientRect();
      const nx = (e.clientX - rect.left) / rect.width - 0.5;
      const ny = (e.clientY - rect.top) / rect.height - 0.5;
      bx(nx * 18);
      by(ny * 12);
      brot(nx * 2.2);
      tx(-nx * 22);
      ty(-ny * 14);
    };

    const onLeave = () => {
      bx(0);
      by(0);
      brot(0);
      tx(0);
      ty(0);
    };

    stage.addEventListener("pointermove", onMove, { passive: true });
    stage.addEventListener("pointerleave", onLeave, { passive: true });
    return () => {
      stage.removeEventListener("pointermove", onMove);
      stage.removeEventListener("pointerleave", onLeave);
    };
  }, []);

  const handleBouquetTap = () => {
    if (isTransitioningRef.current || !bouquetImgRef.current) return;
    playStemSfx(activeSlug);
    gsap.fromTo(
      bouquetImgRef.current,
      { scale: 1, rotation: 0 },
      {
        keyframes: [
          { scale: 1.035, rotation: -1.6, duration: 0.18, ease: "power2.out" },
          { scale: 1.01, rotation: 1.4, duration: 0.22, ease: "sine.inOut" },
          { scale: 1, rotation: 0, duration: 0.3, ease: "power2.out" },
        ],
        overwrite: "auto",
      },
    );
  };

  const titleWords = useMemo(
    () => activeUniverse.universeTitle.split(" "),
    [activeUniverse.universeTitle],
  );

  const stormPetals = stormUniverse.petalPaths;
  const restingPetals = activeUniverse.petalPaths.slice(0, 4);

  return (
    <section
      id="hero"
      ref={heroRef}
      style={{ backgroundColor: activeUniverse.themeBg }}
      className="relative h-[100svh] min-h-[580px] sm:min-h-[660px] w-full overflow-hidden text-ivory flex flex-col justify-between select-none"
    >
      {/* Opening 2.3s Editorial Intro Curtain */}
      {introVisible && (
        <div
          ref={introOverlayRef}
          className="fixed inset-0 z-50 bg-[#141713] text-ivory flex flex-col items-center justify-center px-6"
        >
          <p className="intro-kicker font-mono text-[11px] uppercase tracking-[0.35em] text-ivory/65 mb-4">
            The Art of Flowers
          </p>
          <div className="intro-wordmark font-serif text-6xl sm:text-8xl lowercase tracking-[-0.03em]">
            bloom.
          </div>
          <div className="mt-10 flex items-center gap-4">
            <button
              type="button"
              onClick={() => {
                void unlockSound();
                setIntroVisible(false);
              }}
              className="rounded-full border border-white/25 px-5 py-2 font-mono text-[10px] uppercase tracking-[0.24em] text-ivory/85 hover:bg-white/10 transition-colors cursor-pointer"
            >
              Enter with Sound
            </button>
            <button
              type="button"
              onClick={() => setIntroVisible(false)}
              className="font-mono text-[10px] uppercase tracking-[0.26em] text-ivory/45 hover:text-ivory/85 transition-colors cursor-pointer"
            >
              Skip
            </button>
          </div>
        </div>
      )}

      {/* Invisible Draggable Gesture Proxy */}
      <div ref={dragProxyRef} className="pointer-events-none fixed top-0 left-0 h-1 w-1 opacity-0" />

      {/* Radial Studio Depth Glow */}
      <div
        className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 h-[75svh] w-[75svh] rounded-full blur-3xl transition-colors duration-700"
        style={{ backgroundColor: activeUniverse.themeGlow }}
      />

      {/* Main Interactive Universe Stage */}
      <div
        ref={stageRef}
        className="relative flex-1 w-full flex items-center justify-center pt-14 pb-6 sm:pt-16 sm:pb-8 px-4 sm:px-8 cursor-grab active:cursor-grabbing"
      >
        {/* Top Micro Metadata */}
        <div className="pointer-events-none absolute top-16 sm:top-22 inset-x-4 sm:inset-x-10 flex items-center justify-between gap-4 text-ivory/75">
          <span className="font-mono text-[10px] sm:text-[11px] uppercase tracking-[0.22em] truncate max-w-[78vw] sm:max-w-none">
            {activeUniverse.latinName}
          </span>
          <span className="hidden sm:inline font-mono text-[11px] uppercase tracking-[0.24em] shrink-0">
            {activeUniverse.origin}
          </span>
        </div>

        {/* Oversized Editorial Typography BEHIND Bouquet */}
        <div
          ref={backdropTitleRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-10 flex flex-col items-center justify-center text-center px-3 sm:px-4"
        >
          <span className="font-serif italic text-[18vw] sm:text-[14vw] lg:text-[11.5vw] leading-[0.84] tracking-[-0.03em] text-white/[0.16]">
            {titleWords[0]}
          </span>
          <span className="font-serif text-[19vw] sm:text-[15vw] lg:text-[12.5vw] leading-[0.84] tracking-[-0.03em] text-white/[0.22]">
            {titleWords.slice(1).join(" ")}
          </span>
        </div>

        {/* Subtle Resting Petals Framing the Bouquet */}
        <div className="pointer-events-none absolute inset-0 z-10 max-w-5xl mx-auto">
          {restingPetals.map((petalPath, idx) => {
            const pos = RESTING_ACCENT_POSITIONS[idx];
            return (
              <img
                key={petalPath}
                src={petalPath}
                alt=""
                className={`hero-resting-petal absolute ${pos.size} h-auto object-contain opacity-80 drop-shadow-[0_12px_20px_rgba(0,0,0,0.28)]`}
                style={{
                  top: pos.top,
                  left: pos.left,
                  right: pos.right,
                  bottom: pos.bottom,
                  transform: `rotate(${pos.rotate}deg)`,
                  willChange: "transform",
                }}
              />
            );
          })}
        </div>

        {/* Giant Centerpiece Bouquet (65-80% Viewport Height) */}
        <div
          ref={bouquetParallaxRef}
          onClick={handleBouquetTap}
          className="relative z-20 flex items-center justify-center w-full h-full"
          style={{ willChange: "transform" }}
        >
          <img
            ref={bouquetImgRef}
            src={activeUniverse.bouquet.path}
            alt={activeUniverse.universeTitle}
            draggable={false}
            className="h-[58svh] sm:h-[68svh] lg:h-[76svh] w-auto max-w-[82vw] sm:max-w-[76vw] lg:max-w-[68vw] object-contain drop-shadow-[0_32px_56px_rgba(0,0,0,0.36)]"
            style={{ willChange: "transform, opacity" }}
          />
        </div>

        {/* Left / Right Minimalist Navigation Arrows */}
        <button
          type="button"
          onClick={() => triggerUniverseTransition("prev")}
          disabled={isLocked}
          aria-label="Previous floral universe"
          className="absolute left-2.5 sm:left-6 lg:left-8 top-1/2 -translate-y-1/2 z-30 h-9 w-9 sm:h-11 sm:w-11 lg:h-12 lg:w-12 rounded-full border border-white/25 bg-black/20 backdrop-blur-sm flex items-center justify-center text-ivory hover:bg-white/20 disabled:opacity-40 transition-colors cursor-pointer"
        >
          <span className="font-mono text-xs sm:text-sm">←</span>
        </button>

        <button
          type="button"
          onClick={() => triggerUniverseTransition("next")}
          disabled={isLocked}
          aria-label="Next floral universe"
          className="absolute right-2.5 sm:right-6 lg:right-8 top-1/2 -translate-y-1/2 z-30 h-9 w-9 sm:h-11 sm:w-11 lg:h-12 lg:w-12 rounded-full border border-white/25 bg-black/20 backdrop-blur-sm flex items-center justify-center text-ivory hover:bg-white/20 disabled:opacity-40 transition-colors cursor-pointer"
        >
          <span className="font-mono text-xs sm:text-sm">→</span>
        </button>
      </div>

      {/* 3-Layer Parallax Signature Petal Storm Overlay */}
      <div
        ref={stormLayerRef}
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-40 overflow-hidden"
      >
        {STORM_SPRITES.map((spec, idx) => {
          const petalPath = stormPetals[idx % stormPetals.length];
          return (
            <img
              key={`storm-${idx}`}
              src={petalPath}
              alt=""
              className={`storm-petal-sprite absolute ${spec.sizeClass} ${spec.blurClass} h-auto object-contain opacity-0 drop-shadow-[0_14px_24px_rgba(0,0,0,0.28)]`}
              style={{ willChange: "transform, left, top, opacity" }}
            />
          );
        })}
      </div>

      {/* Bottom Universe Selector & Reel Cue */}
      <div className="relative z-30 border-t border-white/15 bg-black/10 backdrop-blur-xs px-5 sm:px-8 py-4">
        <div className="mx-auto max-w-7xl flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="flex items-center gap-3 text-center sm:text-left">
            <span className="font-serif italic text-xl sm:text-2xl text-ivory">
              {activeUniverse.universeTitle}
            </span>
            <span className="hidden md:inline text-xs text-ivory/75 max-w-md truncate">
              — {activeUniverse.poeticLine}
            </span>
          </div>

          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2" role="tablist" aria-label="Select floral universe">
              {FLOWER_UNIVERSES.map((item, idx) => {
                const isActive = item.slug === activeSlug;
                return (
                  <button
                    key={item.slug}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    aria-label={item.universeTitle}
                    disabled={isLocked}
                    onClick={() => triggerUniverseTransition(idx)}
                    className={`h-2.5 rounded-full transition-all duration-300 cursor-pointer ${
                      isActive ? "w-8 bg-ivory" : "w-2.5 bg-white/35 hover:bg-white/65"
                    }`}
                  />
                );
              })}
            </div>

            <button
              type="button"
              onClick={() => scrollToId("collection")}
              className="hidden sm:inline-flex font-mono text-[10px] uppercase tracking-[0.22em] text-ivory/80 hover:text-ivory transition-colors cursor-pointer"
            >
              Scroll ↓
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
