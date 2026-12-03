"use client";

import React, { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import type { FlowerSlug } from "@/data/assets-manifest";
import { FLOWER_UNIVERSES, FLOWER_UNIVERSE_BY_SLUG } from "@/data/flowers";
import { useAtelier } from "./AtelierContext";

type WrapThemeId = "ivory-gold" | "blush-burgundy" | "green-cream";

interface WrapTheme {
  id: WrapThemeId;
  label: string;
  paperOuter: string;
  paperInner: string;
  paperFront: string;
  ribbon: string;
  ribbonAccent: string;
  tagBg: string;
  tagInk: string;
  swatchA: string;
  swatchB: string;
}

const WRAP_THEMES: WrapTheme[] = [
  {
    id: "ivory-gold",
    label: "Ivory / Gold",
    paperOuter: "#F3EDE0",
    paperInner: "#E4D9C2",
    paperFront: "#FAF6EC",
    ribbon: "#C59E52",
    ribbonAccent: "#9D7935",
    tagBg: "#FAF6EC",
    tagInk: "#2C2416",
    swatchA: "#F3EDE0",
    swatchB: "#C59E52",
  },
  {
    id: "blush-burgundy",
    label: "Blush / Burgundy",
    paperOuter: "#F2D7DC",
    paperInner: "#E1B8C0",
    paperFront: "#F9E9EC",
    ribbon: "#6B122A",
    ribbonAccent: "#48091A",
    tagBg: "#FFF6F7",
    tagInk: "#48091A",
    swatchA: "#F2D7DC",
    swatchB: "#6B122A",
  },
  {
    id: "green-cream",
    label: "Green / Cream",
    paperOuter: "#52634B",
    paperInner: "#EFECE1",
    paperFront: "#607358",
    ribbon: "#EAE4D3",
    ribbonAccent: "#C8BFA8",
    tagBg: "#FAF7EE",
    tagInk: "#263122",
    swatchA: "#52634B",
    swatchB: "#EAE4D3",
  },
];

interface ComposedStem {
  uid: string;
  slug: FlowerSlug;
  angle: number;
  offsetX: number;
  offsetY: number;
  scale: number;
}

const STEM_SLOTS = [
  { angle: 0, offsetX: 0, offsetY: -6, scale: 1 },
  { angle: -12, offsetX: -34, offsetY: 6, scale: 0.94 },
  { angle: 12, offsetX: 34, offsetY: 8, scale: 0.94 },
  { angle: -20, offsetX: -58, offsetY: 16, scale: 0.88 },
  { angle: 20, offsetX: 58, offsetY: 16, scale: 0.88 },
  { angle: -6, offsetX: -18, offsetY: -12, scale: 0.97 },
  { angle: 7, offsetX: 20, offsetY: -10, scale: 0.97 },
  { angle: -16, offsetX: -46, offsetY: 22, scale: 0.9 },
  { angle: 16, offsetX: 46, offsetY: 22, scale: 0.9 },
];

const INITIAL_STEMS: ComposedStem[] = [
  { uid: "init-1", slug: "roses", ...STEM_SLOTS[0] },
  { uid: "init-2", slug: "peonies", ...STEM_SLOTS[1] },
  { uid: "init-3", slug: "lilies", ...STEM_SLOTS[2] },
];

const BURST_VECTORS = [
  { x: -135, y: -125, r: -48 },
  { x: 140, y: -115, r: 52 },
  { x: -165, y: -20, r: -72 },
  { x: 165, y: -10, r: 64 },
  { x: -110, y: 85, r: -34 },
  { x: 115, y: 90, r: 42 },
  { x: -45, y: -160, r: 22 },
  { x: 55, y: -155, r: -28 },
  { x: -10, y: 120, r: 16 },
  { x: 85, y: 40, r: 85 },
];

export function BespokeSection() {
  const { playStemSfx, playWrapSfx } = useAtelier();
  const [stems, setStems] = useState<ComposedStem[]>(INITIAL_STEMS);
  const [wrapThemeId, setWrapThemeId] = useState<WrapThemeId>("ivory-gold");
  const [isWrapped, setIsWrapped] = useState(false);
  const [isAnimatingWrap, setIsAnimatingWrap] = useState(false);
  const [burstSlug, setBurstSlug] = useState<FlowerSlug>("roses");
  const [flySlug, setFlySlug] = useState<FlowerSlug>("roses");

  const sectionRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const bouquetClusterRef = useRef<HTMLDivElement>(null);
  const flyerWrapRef = useRef<HTMLDivElement>(null);
  const flyerInnerRef = useRef<HTMLImageElement>(null);
  const burstLayerRef = useRef<HTMLDivElement>(null);
  const wrapPaperRef = useRef<HTMLDivElement>(null);
  const ribbonRef = useRef<HTMLDivElement>(null);
  const giftTagRef = useRef<HTMLDivElement>(null);

  const flyCtxRef = useRef<gsap.Context | null>(null);
  const wrapCtxRef = useRef<gsap.Context | null>(null);
  const stemCounterRef = useRef(4);

  const wrapTheme = WRAP_THEMES.find((t) => t.id === wrapThemeId) ?? WRAP_THEMES[0];

  useEffect(() => {
    return () => {
      flyCtxRef.current?.revert();
      wrapCtxRef.current?.revert();
    };
  }, []);

  const resetWrapInstant = () => {
    wrapCtxRef.current?.revert();
    setIsWrapped(false);
    setIsAnimatingWrap(false);
    if (bouquetClusterRef.current) {
      gsap.set(bouquetClusterRef.current, { y: 0, scale: 1 });
    }
    if (wrapPaperRef.current) {
      gsap.set(wrapPaperRef.current, { opacity: 0 });
    }
    if (ribbonRef.current) {
      gsap.set(ribbonRef.current, { opacity: 0 });
    }
    if (giftTagRef.current) {
      gsap.set(giftTagRef.current, { opacity: 0 });
    }
  };

  const handleStemClick = (
    slug: FlowerSlug,
    buttonEl: HTMLButtonElement,
  ) => {
    if (isAnimatingWrap) return;
    if (isWrapped) {
      resetWrapInstant();
    }

    const stage = stageRef.current;
    const flyerWrap = flyerWrapRef.current;
    const flyerInner = flyerInnerRef.current;
    if (!stage || !flyerWrap || !flyerInner) return;

    const btnRect = buttonEl.getBoundingClientRect();
    const stageRect = stage.getBoundingClientRect();

    const startX = btnRect.left + btnRect.width / 2 - (stageRect.left + stageRect.width / 2);
    const startY = btnRect.top + btnRect.height / 2 - (stageRect.top + stageRect.height / 2);

    setFlySlug(slug);
    setBurstSlug(slug);
    playStemSfx(slug);

    flyCtxRef.current?.revert();
    flyCtxRef.current = gsap.context(() => {
      const burstNodes = gsap.utils.toArray<HTMLElement>(".stem-burst-petal");
      gsap.set(burstNodes, { x: 0, y: 0, scale: 0.4, opacity: 0, rotation: 0 });

      const tl = gsap.timeline();

      // Curved arc flight: horizontal X eases smoothly while inner image arcs upward then lands
      gsap.set(flyerWrap, { x: startX, y: startY, opacity: 1, scale: 0.42 });
      gsap.set(flyerInner, { y: 0, rotation: startX < 0 ? -24 : 24 });

      tl.to(
        flyerWrap,
        {
          x: 0,
          y: 0,
          scale: 0.95,
          duration: 0.62,
          ease: "power2.inOut",
        },
        0,
      )
        .to(
          flyerInner,
          {
            keyframes: [
              { y: -115, rotation: 0, duration: 0.31, ease: "power2.out" },
              { y: 0, rotation: 0, duration: 0.31, ease: "power2.in" },
            ],
          },
          0,
        )
        .to(
          flyerWrap,
          { opacity: 0, duration: 0.14, ease: "power1.out" },
          0.56,
        )
        .call(
          () => {
            setStems((prev) => {
              const slot = STEM_SLOTS[prev.length % STEM_SLOTS.length];
              const uid = `stem-${stemCounterRef.current++}`;
              const next = [
                ...prev,
                { uid, slug, ...slot },
              ];
              return next.length > 9 ? next.slice(next.length - 9) : next;
            });
          },
          undefined,
          0.54,
        )
        .fromTo(
          bouquetClusterRef.current,
          { scale: 1 },
          {
            scale: 1.05,
            duration: 0.18,
            yoyo: true,
            repeat: 1,
            ease: "power2.out",
          },
          0.55,
        )
        .to(
          burstNodes,
          {
            x: (i) => BURST_VECTORS[i % BURST_VECTORS.length].x,
            y: (i) => BURST_VECTORS[i % BURST_VECTORS.length].y,
            rotation: (i) => BURST_VECTORS[i % BURST_VECTORS.length].r,
            scale: 1,
            opacity: 1,
            duration: 0.52,
            stagger: 0.02,
            ease: "power3.out",
          },
          0.56,
        )
        .to(
          burstNodes,
          {
            y: "+=34",
            opacity: 0,
            duration: 0.45,
            stagger: 0.015,
            ease: "power1.in",
          },
          0.92,
        );
    }, stageRef);
  };

  const handleWrapBouquet = () => {
    if (isAnimatingWrap || stems.length === 0) return;

    setIsAnimatingWrap(true);
    playWrapSfx(stems[0]?.slug ?? "roses");
    wrapCtxRef.current?.revert();

    wrapCtxRef.current = gsap.context(() => {
      const tl = gsap.timeline({
        onComplete: () => {
          setIsWrapped(true);
          setIsAnimatingWrap(false);
        },
      });

      // 1. Lift the composed bouquet upward
      tl.to(bouquetClusterRef.current, {
        y: -30,
        scale: 0.96,
        duration: 0.55,
        ease: "power3.out",
      });

      // 2. Unfold & fold layered wrapping paper around the stems
      tl.set(wrapPaperRef.current, { opacity: 1 }, 0.25)
        .fromTo(
          ".wrap-sheet-back",
          { scaleY: 0.2, y: 40, opacity: 0 },
          { scaleY: 1, y: 0, opacity: 1, duration: 0.45, ease: "power3.out" },
          0.28,
        )
        .fromTo(
          ".wrap-sheet-left",
          { x: -90, rotation: -26, opacity: 0 },
          { x: 0, rotation: -7, opacity: 1, duration: 0.48, ease: "power3.out" },
          0.46,
        )
        .fromTo(
          ".wrap-sheet-right",
          { x: 90, rotation: 26, opacity: 0 },
          { x: 0, rotation: 7, opacity: 1, duration: 0.48, ease: "power3.out" },
          0.52,
        )
        .fromTo(
          ".wrap-sheet-front",
          { y: 70, scaleY: 0.5, opacity: 0 },
          { y: 0, scaleY: 1, opacity: 1, duration: 0.42, ease: "power2.out" },
          0.66,
        );

      // 3. Tie satin ribbon snugly at the waist
      tl.set(ribbonRef.current, { opacity: 1 }, 0.88)
        .fromTo(
          ".ribbon-band",
          { scaleX: 0 },
          { scaleX: 1, duration: 0.36, ease: "power2.inOut" },
          0.9,
        )
        .fromTo(
          ".ribbon-bow",
          { scale: 0, rotation: -12 },
          { scale: 1, rotation: 0, duration: 0.42, ease: "back.out(1.8)" },
          1.12,
        );

      // 4. Reveal "Wrapped with love." letterpress tag
      tl.fromTo(
        giftTagRef.current,
        { opacity: 0, y: 16, rotation: -16, scale: 0.88 },
        {
          opacity: 1,
          y: 0,
          rotation: -5,
          scale: 1,
          duration: 0.5,
          ease: "back.out(1.5)",
        },
        1.32,
      );
    }, stageRef);
  };

  const burstPetals = FLOWER_UNIVERSE_BY_SLUG[burstSlug].petalPaths.slice(
    0,
    BURST_VECTORS.length,
  );
  const flyerFlower = FLOWER_UNIVERSE_BY_SLUG[flySlug];

  return (
    <section
      id="bespoke"
      ref={sectionRef}
      className="py-24 md:py-32 bg-ivory text-ink border-b border-ink/10 overflow-hidden"
    >
      <div className="mx-auto max-w-7xl px-6 md:px-10 space-y-12">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="space-y-3 max-w-2xl">
            <p className="font-mono text-[11px] uppercase tracking-[0.24em] text-moss">
              Cinematic Gift Atelier
            </p>
            <h2 className="font-serif text-4xl sm:text-5xl text-ink leading-tight">
              Gather Your Stems,{" "}
              <span className="italic font-normal text-moss">
                Wrap With Ritual
              </span>
            </h2>
            <p className="text-sm sm:text-base text-sage leading-relaxed">
              Tap any single flower below to send it arcing into the centerpiece with a
              shower of petals, then choose a paper palette and wrap your bouquet.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <span className="font-mono text-xs uppercase tracking-[0.2em] text-sage">
              {stems.length} / 9 Stems Composed
            </span>
            <button
              type="button"
              onClick={() => {
                resetWrapInstant();
                setStems(INITIAL_STEMS);
              }}
              className="rounded-full border border-ink/20 px-4 py-2 font-mono text-[10px] uppercase tracking-[0.18em] text-ink hover:bg-linen transition-colors cursor-pointer"
            >
              Reset Stems
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">
          {/* Interactive Gift Wrapping Stage */}
          <div className="lg:col-span-7">
            <div
              ref={stageRef}
              className="relative h-[430px] sm:h-[520px] lg:h-[580px] rounded-[2rem] border border-ink/12 bg-[#222520] overflow-hidden flex items-center justify-center p-4 sm:p-6 shadow-[0_28px_70px_rgba(23,25,22,0.16)]"
            >
              <span className="pointer-events-none absolute top-5 left-6 font-mono text-[10px] uppercase tracking-[0.22em] text-ivory/55">
                Atelier Table · {wrapTheme.label}
              </span>
              <span className="pointer-events-none absolute top-5 right-6 font-mono text-[10px] uppercase tracking-[0.22em] text-ivory/55">
                {isWrapped ? "Wrapped" : "Unwrapped"}
              </span>

              {/* Soft Radial Backlight */}
              <div className="pointer-events-none absolute h-80 w-80 rounded-full bg-ivory/[0.06] blur-3xl" />

              {/* Flying Stem Overlay (Arcs from clicked flower to center) */}
              <div
                ref={flyerWrapRef}
                className="pointer-events-none absolute z-30 opacity-0"
                style={{ willChange: "transform, opacity" }}
              >
                <img
                  ref={flyerInnerRef}
                  src={flyerFlower.flower.path}
                  alt=""
                  className="h-56 sm:h-64 w-auto object-contain drop-shadow-[0_18px_28px_rgba(0,0,0,0.45)]"
                />
              </div>

              {/* Petal Explosion Layer */}
              <div
                ref={burstLayerRef}
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 z-30 flex items-center justify-center"
              >
                {burstPetals.map((petalPath, idx) => (
                  <img
                    key={`${burstSlug}-burst-${idx}`}
                    src={petalPath}
                    alt=""
                    className="stem-burst-petal absolute w-10 sm:w-14 h-auto object-contain opacity-0 drop-shadow-[0_8px_14px_rgba(0,0,0,0.3)]"
                    style={{ willChange: "transform, opacity" }}
                  />
                ))}
              </div>

              {/* Layered Wrapping Paper (Back Sheet behind stems) */}
              <div
                ref={wrapPaperRef}
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 flex items-end justify-center pb-8 opacity-0"
              >
                {/* Back Fan Cone */}
                <div
                  className="wrap-sheet-back absolute bottom-10 w-64 sm:w-76 h-72 sm:h-84 rounded-t-[3rem] shadow-2xl origin-bottom"
                  style={{
                    backgroundColor: wrapTheme.paperInner,
                    clipPath: "polygon(12% 0%, 88% 0%, 66% 100%, 34% 100%)",
                  }}
                />
              </div>

              {/* Composed Stems Cluster */}
              <div
                ref={bouquetClusterRef}
                className="relative z-10 flex items-center justify-center h-[300px] sm:h-[370px] lg:h-[410px] w-full"
                style={{ willChange: "transform" }}
              >
                {stems.map((stem, idx) => {
                  const info = FLOWER_UNIVERSE_BY_SLUG[stem.slug];
                  return (
                    <img
                      key={stem.uid}
                      src={info.flower.path}
                      alt={info.shortName}
                      className="absolute h-[230px] sm:h-[300px] lg:h-[340px] w-auto object-contain drop-shadow-[0_18px_26px_rgba(0,0,0,0.38)] transition-transform duration-300"
                      style={{
                        zIndex: 10 + idx,
                        transform: `translate(${stem.offsetX}px, ${stem.offsetY}px) rotate(${stem.angle}deg) scale(${stem.scale})`,
                      }}
                    />
                  );
                })}
              </div>

              {/* Front Wrapping Paper Folds + Ribbon + Gift Tag */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 z-20 flex items-end justify-center pb-6 sm:pb-8"
              >
                <div className="relative w-64 sm:w-76 lg:w-84 h-48 sm:h-58 lg:h-64 flex items-end justify-center">
                  <div
                    className="wrap-sheet-left absolute bottom-0 left-3 w-36 sm:w-44 lg:w-48 h-44 sm:h-52 lg:h-58 shadow-xl origin-bottom-right"
                    style={{
                      backgroundColor: wrapTheme.paperOuter,
                      clipPath: "polygon(0% 10%, 92% 30%, 68% 100%, 28% 100%)",
                      opacity: isWrapped || isAnimatingWrap ? 1 : 0,
                    }}
                  />
                  <div
                    className="wrap-sheet-right absolute bottom-0 right-3 w-36 sm:w-44 lg:w-48 h-44 sm:h-52 lg:h-58 shadow-xl origin-bottom-left"
                    style={{
                      backgroundColor: wrapTheme.paperOuter,
                      clipPath: "polygon(8% 30%, 100% 10%, 72% 100%, 32% 100%)",
                      opacity: isWrapped || isAnimatingWrap ? 1 : 0,
                    }}
                  />
                  <div
                    className="wrap-sheet-front absolute bottom-0 w-36 sm:w-44 lg:w-48 h-36 sm:h-40 lg:h-44 shadow-2xl origin-bottom"
                    style={{
                      backgroundColor: wrapTheme.paperFront,
                      clipPath: "polygon(6% 12%, 94% 12%, 72% 100%, 28% 100%)",
                      opacity: isWrapped || isAnimatingWrap ? 1 : 0,
                    }}
                  />
                </div>
              </div>

              {/* Satin Ribbon Waist + Bow */}
              <div
                ref={ribbonRef}
                aria-hidden="true"
                className="pointer-events-none absolute bottom-14 sm:bottom-18 lg:bottom-20 z-30 flex flex-col items-center opacity-0"
              >
                <div
                  className="ribbon-band h-4 w-32 sm:w-36 rounded-full shadow-md"
                  style={{ backgroundColor: wrapTheme.ribbon }}
                />
                <div className="ribbon-bow -mt-3 flex items-center justify-center">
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

              {/* Letterpress Gift Tag */}
              <div
                ref={giftTagRef}
                className="pointer-events-none absolute bottom-4 right-4 sm:bottom-6 sm:right-12 lg:right-16 z-30 opacity-0"
              >
                <div
                  className="rounded-lg px-3.5 py-2 sm:px-4 sm:py-2.5 shadow-xl border border-black/10"
                  style={{ backgroundColor: wrapTheme.tagBg, color: wrapTheme.tagInk }}
                >
                  <div className="font-mono text-[8px] uppercase tracking-[0.24em] opacity-60">
                    bloom. atelier
                  </div>
                  <div className="font-serif italic text-base sm:text-xl leading-tight">
                    Wrapped with love.
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Right Controls: Single Stem Picker + Wrap Theme + Action */}
          <div className="lg:col-span-5 rounded-[2rem] border border-ink/12 bg-linen/55 p-5 sm:p-8 flex flex-col justify-between gap-6 sm:gap-8">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-moss">
                  01 · Tap Stem to Add
                </span>
                <span className="font-mono text-[10px] uppercase tracking-wider text-sage">
                  Curved Flight + Burst
                </span>
              </div>

              <div className="grid grid-cols-3 sm:grid-cols-6 lg:grid-cols-3 gap-2.5 sm:gap-3">
                {FLOWER_UNIVERSES.map((item) => (
                  <button
                    key={item.slug}
                    type="button"
                    disabled={isAnimatingWrap}
                    onClick={(e) => handleStemClick(item.slug, e.currentTarget)}
                    className="group rounded-2xl border border-ink/12 bg-ivory p-2.5 sm:p-3 flex flex-col items-center gap-1.5 sm:gap-2 hover:border-ink/40 hover:shadow-sm transition-colors disabled:opacity-50 cursor-pointer"
                  >
                    <div className="h-16 sm:h-20 w-full flex items-center justify-center">
                      <img
                        src={item.flower.path}
                        alt={item.shortName}
                        className="max-h-full w-auto object-contain transition-transform duration-300 group-hover:-translate-y-1 group-hover:scale-105"
                      />
                    </div>
                    <span className="font-serif text-xs sm:text-sm text-ink">{item.shortName}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-4 border-t border-ink/12 pt-5 sm:pt-6">
              <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-moss block">
                02 · Paper & Ribbon Palette
              </span>

              <div className="grid grid-cols-3 gap-2 sm:gap-2.5">
                {WRAP_THEMES.map((theme) => {
                  const selected = theme.id === wrapThemeId;
                  return (
                    <button
                      key={theme.id}
                      type="button"
                      disabled={isAnimatingWrap}
                      onClick={() => {
                        setWrapThemeId(theme.id);
                        if (isWrapped) resetWrapInstant();
                      }}
                      className={`rounded-xl border p-3 text-left transition-all cursor-pointer ${
                        selected
                          ? "border-ink bg-ink text-ivory"
                          : "border-ink/12 bg-ivory text-ink hover:bg-parchment/70"
                      }`}
                    >
                      <div className="flex items-center gap-1.5 mb-2">
                        <span
                          className="h-3.5 w-3.5 rounded-full border border-black/15"
                          style={{ backgroundColor: theme.swatchA }}
                        />
                        <span
                          className="h-3.5 w-3.5 rounded-full border border-black/15"
                          style={{ backgroundColor: theme.swatchB }}
                        />
                      </div>
                      <div className="text-xs font-medium">{theme.label}</div>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-3 pt-2">
              <button
                type="button"
                disabled={isAnimatingWrap}
                onClick={handleWrapBouquet}
                className="flex-1 rounded-full bg-ink py-4 px-6 font-mono text-xs uppercase tracking-[0.22em] text-ivory hover:bg-moss disabled:opacity-50 transition-colors cursor-pointer"
              >
                {isAnimatingWrap
                  ? "Wrapping..."
                  : isWrapped
                    ? "Re-Wrap My Bouquet"
                    : "Wrap My Bouquet"}
              </button>

              {isWrapped && (
                <button
                  type="button"
                  onClick={resetWrapInstant}
                  className="rounded-full border border-ink/25 py-4 px-5 font-mono text-[11px] uppercase tracking-[0.18em] text-ink hover:bg-parchment transition-colors cursor-pointer"
                >
                  Unwrap
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
