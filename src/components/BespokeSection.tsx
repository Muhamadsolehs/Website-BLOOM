"use client";

import React, { useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import gsap from "gsap";
import type { FlowerSlug } from "@/data/assets-manifest";
import { FLOWER_UNIVERSES, FLOWER_UNIVERSE_BY_SLUG } from "@/data/flowers";
import { STEM_SLOTS, WRAP_THEMES, type WrapThemeId } from "@/data/wrap-themes";
import {
  buildDefaultGiftSlug,
  buildGiftPath,
  buildMailtoHref,
  buildShareGreeting,
  slugifyGiftSegment,
} from "@/lib/gift-link";
import { useAtelier } from "./AtelierContext";

interface ComposedStem {
  uid: string;
  slug: FlowerSlug;
  angle: number;
  offsetX: number;
  offsetY: number;
  scale: number;
}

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
  const [fromName, setFromName] = useState("");
  const [forName, setForName] = useState("");
  const [giftNote, setGiftNote] = useState("");
  const [customSlug, setCustomSlug] = useState("");
  const [recipientEmail, setRecipientEmail] = useState("");
  const [copiedMode, setCopiedMode] = useState<"none" | "greeting" | "url">("none");
  const originUrl = useSyncExternalStore(
    () => () => {},
    () => window.location.origin,
    () => "",
  );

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
  const focalFlower = FLOWER_UNIVERSE_BY_SLUG[stems[0]?.slug ?? "roses"];

  useEffect(() => {
    return () => {
      flyCtxRef.current?.revert();
      wrapCtxRef.current?.revert();
    };
  }, []);

  const giftPayload = useMemo(
    () => ({
      stems: stems.map((s) => s.slug),
      wrap: wrapThemeId,
      from: fromName.trim() || "Someone Who Cares",
      to: forName.trim() || "You",
      note: giftNote.trim() || undefined,
      customSlug: customSlug.trim() || undefined,
    }),
    [stems, wrapThemeId, fromName, forName, giftNote, customSlug],
  );

  const defaultSlugPreview = useMemo(
    () => buildDefaultGiftSlug(forName.trim() || "You", fromName.trim() || "Someone Who Cares"),
    [forName, fromName],
  );
  const giftRelativePath = useMemo(() => buildGiftPath(giftPayload), [giftPayload]);
  const fullGiftUrl = originUrl ? `${originUrl}${giftRelativePath}` : giftRelativePath;
  const shareGreeting = useMemo(
    () => buildShareGreeting(giftPayload, fullGiftUrl),
    [giftPayload, fullGiftUrl],
  );
  const mailtoHref = useMemo(
    () => buildMailtoHref(giftPayload, fullGiftUrl, recipientEmail),
    [giftPayload, fullGiftUrl, recipientEmail],
  );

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

  const handleStemClick = (slug: FlowerSlug, buttonEl: HTMLButtonElement) => {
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
              const next = [...prev, { uid, slug, ...slot }];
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

      tl.to(bouquetClusterRef.current, {
        y: -30,
        scale: 0.96,
        duration: 0.55,
        ease: "power3.out",
      });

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

  const copyTextToClipboard = async (text: string, mode: "greeting" | "url") => {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const textarea = document.createElement("textarea");
      textarea.value = text;
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand("copy");
      document.body.removeChild(textarea);
    }
    setCopiedMode(mode);
    window.setTimeout(() => setCopiedMode("none"), 2600);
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
      className="py-20 sm:py-24 md:py-32 bg-ivory text-ink border-b border-ink/10 overflow-hidden"
    >
      <div className="mx-auto max-w-7xl px-5 sm:px-6 md:px-10 space-y-10 sm:space-y-12">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="space-y-3 max-w-2xl">
            <p className="font-mono text-[11px] uppercase tracking-[0.24em] text-moss">
              Cinematic Gift Atelier
            </p>
            <h2 className="font-serif text-4xl sm:text-5xl text-ink leading-tight">
              Gather Your Stems,{" "}
              <span className="italic font-normal text-moss">
                Wrap & Send With Love
              </span>
            </h2>
            <p className="text-sm sm:text-base text-sage leading-relaxed">
              Tap single stems to send them arcing into your bouquet, personalize the
              dedication card, wrap it in ribbon, and share a private musical gift page.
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

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
          {/* Interactive Gift Wrapping Stage */}
          <div className="lg:col-span-6 xl:col-span-7 lg:sticky lg:top-24">
            <div
              ref={stageRef}
              style={{
                background: `radial-gradient(circle at 50% 42%, ${wrapTheme.stageBg} 0%, ${wrapTheme.stageBgDeep} 74%, #111310 100%)`,
              }}
              className="relative h-[430px] sm:h-[520px] lg:h-[600px] rounded-[2rem] border border-ink/12 overflow-hidden flex items-center justify-center p-4 sm:p-6 shadow-[0_28px_70px_rgba(23,25,22,0.16)] transition-[background] duration-500"
            >
              <span className="pointer-events-none absolute top-5 left-6 font-mono text-[10px] uppercase tracking-[0.22em] text-ivory/65">
                Atelier Table · {wrapTheme.label}
              </span>
              <span className="pointer-events-none absolute top-5 right-6 font-mono text-[10px] uppercase tracking-[0.22em] text-ivory/65">
                {isWrapped ? "Wrapped" : "Unwrapped"}
              </span>

              <div
                className="pointer-events-none absolute h-80 w-80 rounded-full blur-3xl transition-colors duration-500"
                style={{ backgroundColor: wrapTheme.stageGlow }}
              />
              <div
                className="pointer-events-none absolute h-56 w-56 rounded-full blur-2xl opacity-70 transition-colors duration-500"
                style={{ backgroundColor: focalFlower.themeGlow }}
              />

              {/* Flying Stem Overlay */}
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

              {/* Back Paper Cone */}
              <div
                ref={wrapPaperRef}
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 flex items-end justify-center pb-8 opacity-0"
              >
                <div
                  className="wrap-sheet-back absolute bottom-10 w-56 sm:w-72 lg:w-76 h-64 sm:h-76 lg:h-84 rounded-t-[3rem] shadow-2xl origin-bottom"
                  style={{
                    backgroundColor: wrapTheme.paperInner,
                    clipPath: "polygon(12% 0%, 88% 0%, 66% 100%, 34% 100%)",
                  }}
                />
              </div>

              {/* Composed Stems Cluster */}
              <div
                ref={bouquetClusterRef}
                onClick={() => {
                  if (isAnimatingWrap || !bouquetClusterRef.current) return;
                  gsap.fromTo(
                    bouquetClusterRef.current,
                    { rotation: 0 },
                    {
                      keyframes: [
                        { rotation: -2.2, duration: 0.18, ease: "power2.out" },
                        { rotation: 2.0, duration: 0.22, ease: "sine.inOut" },
                        { rotation: 0, duration: 0.3, ease: "power2.out" },
                      ],
                      overwrite: "auto",
                    },
                  );
                }}
                className="relative z-10 flex items-center justify-center h-[300px] sm:h-[370px] lg:h-[410px] w-full cursor-pointer"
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

              {/* Front Paper Folds */}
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

              {/* Dynamic Letterpress Gift Tag */}
              <div
                ref={giftTagRef}
                className="pointer-events-none absolute bottom-4 right-4 sm:bottom-6 sm:right-12 lg:right-14 z-30 opacity-0 max-w-[190px]"
              >
                <div
                  className="rounded-lg px-3.5 py-2 sm:px-4 sm:py-2.5 shadow-xl border border-black/10"
                  style={{ backgroundColor: wrapTheme.tagBg, color: wrapTheme.tagInk }}
                >
                  <div className="font-mono text-[8px] uppercase tracking-[0.22em] opacity-65 truncate">
                    For {forName.trim() || "You"}
                  </div>
                  <div className="font-serif italic text-base sm:text-xl leading-tight">
                    Wrapped with love.
                  </div>
                  {fromName.trim() && (
                    <div className="font-mono text-[8px] uppercase tracking-[0.18em] opacity-65 mt-0.5 truncate">
                      — {fromName.trim()}
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Right Controls: Stems + Wrap + Dedication + Delivery */}
          <div className="lg:col-span-6 xl:col-span-5 rounded-[2rem] border border-ink/12 bg-linen/55 p-5 sm:p-8 flex flex-col justify-between gap-6">
            {/* 01: Stem Picker */}
            <div className="space-y-3.5">
              <div className="flex items-center justify-between">
                <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-moss">
                  01 · Tap Stem to Add
                </span>
                <span className="font-mono text-[10px] uppercase tracking-wider text-sage">
                  Curved Flight + Burst
                </span>
              </div>

              <div className="grid grid-cols-3 sm:grid-cols-6 lg:grid-cols-3 gap-2.5">
                {FLOWER_UNIVERSES.map((item) => (
                  <button
                    key={item.slug}
                    type="button"
                    disabled={isAnimatingWrap}
                    onClick={(e) => handleStemClick(item.slug, e.currentTarget)}
                    className="group rounded-2xl border border-ink/12 bg-ivory p-2.5 flex flex-col items-center gap-1.5 hover:border-ink/40 hover:shadow-sm transition-colors disabled:opacity-50 cursor-pointer"
                  >
                    <div className="h-14 sm:h-16 w-full flex items-center justify-center">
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

            {/* 02: Paper & Ribbon (10 Themes) */}
            <div className="space-y-3 border-t border-ink/12 pt-5">
              <div className="flex items-center justify-between">
                <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-moss">
                  02 · Paper & Ribbon Palette
                </span>
                <span className="font-mono text-[10px] uppercase tracking-wider text-sage">
                  10 Themes
                </span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-5 lg:grid-cols-2 gap-2">
                {WRAP_THEMES.map((theme) => {
                  const selected = theme.id === wrapThemeId;
                  return (
                    <button
                      key={theme.id}
                      type="button"
                      disabled={isAnimatingWrap}
                      onClick={() => setWrapThemeId(theme.id)}
                      className={`rounded-xl border px-3 py-2 text-left transition-colors flex items-center gap-2.5 cursor-pointer ${
                        selected
                          ? "border-ink bg-ink text-ivory"
                          : "border-ink/12 bg-ivory text-ink hover:bg-parchment/70"
                      }`}
                    >
                      <div className="flex items-center shrink-0">
                        <span
                          className="h-3.5 w-3.5 rounded-full border border-black/15"
                          style={{ backgroundColor: theme.swatchA }}
                        />
                        <span
                          className="-ml-1 h-3.5 w-3.5 rounded-full border border-black/15"
                          style={{ backgroundColor: theme.swatchB }}
                        />
                      </div>
                      <div className="text-[11px] font-medium leading-tight truncate">
                        {theme.label}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* 03: Personalization (From / For / Optional Note) */}
            <div className="space-y-3.5 border-t border-ink/12 pt-5">
              <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-moss block">
                03 · Personalize Dedication
              </span>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label
                    htmlFor="gift-from"
                    className="font-mono text-[10px] uppercase tracking-[0.18em] text-sage block"
                  >
                    From
                  </label>
                  <input
                    id="gift-from"
                    type="text"
                    maxLength={60}
                    value={fromName}
                    onChange={(e) => setFromName(e.target.value)}
                    placeholder="Your name..."
                    className="w-full rounded-xl border border-ink/15 bg-ivory px-3.5 py-2.5 text-sm text-ink placeholder:text-sage/60 focus:outline-none focus:border-ink"
                  />
                </div>

                <div className="space-y-1">
                  <label
                    htmlFor="gift-for"
                    className="font-mono text-[10px] uppercase tracking-[0.18em] text-sage block"
                  >
                    For
                  </label>
                  <input
                    id="gift-for"
                    type="text"
                    maxLength={60}
                    value={forName}
                    onChange={(e) => setForName(e.target.value)}
                    placeholder="Recipient name..."
                    className="w-full rounded-xl border border-ink/15 bg-ivory px-3.5 py-2.5 text-sm text-ink placeholder:text-sage/60 focus:outline-none focus:border-ink"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <div className="flex items-center justify-between">
                  <label
                    htmlFor="gift-note"
                    className="font-mono text-[10px] uppercase tracking-[0.18em] text-sage"
                  >
                    Note (Optional)
                  </label>
                  <span className="font-mono text-[10px] text-sage/70">
                    {giftNote.length}/240
                  </span>
                </div>
                <textarea
                  id="gift-note"
                  rows={2}
                  maxLength={240}
                  value={giftNote}
                  onChange={(e) => setGiftNote(e.target.value)}
                  placeholder="Write a heartfelt note for your recipient..."
                  className="w-full resize-none rounded-xl border border-ink/15 bg-ivory px-3.5 py-2.5 text-sm text-ink placeholder:text-sage/60 focus:outline-none focus:border-ink"
                />
              </div>
            </div>

            {/* 04: Wrap CTA */}
            <div className="flex flex-col sm:flex-row gap-3 pt-1">
              <button
                type="button"
                disabled={isAnimatingWrap}
                onClick={handleWrapBouquet}
                className="flex-1 rounded-full bg-ink py-3.5 px-6 font-mono text-xs uppercase tracking-[0.22em] text-ivory hover:bg-moss disabled:opacity-50 transition-colors cursor-pointer"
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
                  className="rounded-full border border-ink/25 py-3.5 px-5 font-mono text-[11px] uppercase tracking-[0.18em] text-ink hover:bg-parchment transition-colors cursor-pointer"
                >
                  Unwrap
                </button>
              )}
            </div>

            {/* 05: Delivery Options (Revealed once wrapped) */}
            {isWrapped && (
              <div className="rounded-2xl border border-moss/25 bg-ivory p-4 sm:p-5 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-moss">
                    Ready to Send · Custom Gift Link
                  </span>
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() => void copyTextToClipboard(fullGiftUrl, "url")}
                      className="font-mono text-[10px] uppercase tracking-[0.16em] text-sage hover:text-ink transition-colors cursor-pointer"
                    >
                      {copiedMode === "url" ? "URL Copied ✓" : "Copy URL Only"}
                    </button>
                    <a
                      href={giftRelativePath}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-mono text-[10px] uppercase tracking-[0.18em] text-ink underline underline-offset-4 hover:text-moss"
                    >
                      Preview ↗
                    </a>
                  </div>
                </div>

                {/* Custom Readable Slug Input */}
                <div className="space-y-1">
                  <label
                    htmlFor="gift-custom-slug"
                    className="font-mono text-[10px] uppercase tracking-[0.18em] text-sage block"
                  >
                    Custom Link Name (Optional)
                  </label>
                  <div className="flex items-center rounded-xl border border-ink/12 bg-linen/60 px-3 py-2 text-xs">
                    <span className="font-mono text-[11px] text-sage shrink-0">/gift/</span>
                    <input
                      id="gift-custom-slug"
                      type="text"
                      maxLength={48}
                      value={customSlug}
                      onChange={(e) => setCustomSlug(slugifyGiftSegment(e.target.value))}
                      placeholder={defaultSlugPreview}
                      className="w-full bg-transparent font-mono text-[11px] text-ink placeholder:text-sage/60 focus:outline-none ml-0.5"
                    />
                  </div>
                </div>

                {/* Readable URL + Copy Invite Button (Includes Opening Sentence) */}
                <div className="space-y-2">
                  <div className="flex flex-col sm:flex-row gap-2">
                    <input
                      type="text"
                      readOnly
                      value={fullGiftUrl}
                      aria-label="Shareable custom bouquet gift URL"
                      className="flex-1 rounded-xl border border-ink/12 bg-linen/70 px-3 py-2 font-mono text-[11px] text-ink/80 truncate focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => void copyTextToClipboard(shareGreeting, "greeting")}
                      className="shrink-0 rounded-xl bg-moss px-4 py-2 font-mono text-[10px] uppercase tracking-[0.16em] text-ivory hover:bg-ink transition-colors cursor-pointer"
                    >
                      {copiedMode === "greeting" ? "Copied + Pesan ✓" : "Copy Link + Pesan"}
                    </button>
                  </div>

                  <div className="rounded-xl border border-ink/10 bg-linen/45 px-3 py-2.5 text-[11px] leading-relaxed text-ink/75 whitespace-pre-line break-words [overflow-wrap:anywhere]">
                    <span className="font-mono text-[9px] uppercase tracking-[0.18em] text-moss block mb-1">
                      Preview Teks yang Disalin:
                    </span>
                    {shareGreeting}
                  </div>
                </div>

                {/* Email Delivery Option */}
                <div className="border-t border-ink/10 pt-3 flex flex-col sm:flex-row gap-2">
                  <input
                    type="email"
                    value={recipientEmail}
                    onChange={(e) => setRecipientEmail(e.target.value)}
                    placeholder="Recipient email (optional)..."
                    aria-label="Recipient email address"
                    className="flex-1 rounded-xl border border-ink/12 bg-linen/50 px-3 py-2 text-xs text-ink placeholder:text-sage/65 focus:outline-none focus:border-ink"
                  />
                  <a
                    href={mailtoHref}
                    className="shrink-0 inline-flex items-center justify-center rounded-xl border border-ink/25 bg-ivory px-4 py-2 font-mono text-[10px] uppercase tracking-[0.18em] text-ink hover:bg-ink hover:text-ivory transition-colors"
                  >
                    Send via Email ✉
                  </a>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
