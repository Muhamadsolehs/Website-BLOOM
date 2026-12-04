"use client";

import React, { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { FLOWER_UNIVERSES, FLOWER_UNIVERSE_BY_SLUG } from "@/data/flowers";
import { useAtelier } from "./AtelierContext";

gsap.registerPlugin(ScrollTrigger);

type AnatomyFocus = "all" | "corolla" | "foliage" | "stem";

const ANATOMY_PETAL_ORBITS = [
  { x: -165, y: -155, rot: -32, top: "14%", left: "16%", size: "w-14 sm:w-18" },
  { x: 175, y: -140, rot: 28, top: "16%", right: "14%", size: "w-16 sm:w-20" },
  { x: -195, y: -20, rot: -54, top: "38%", left: "10%", size: "w-14 sm:w-16" },
  { x: 200, y: 15, rot: 42, top: "42%", right: "10%", size: "w-14 sm:w-18" },
  { x: -150, y: 120, rot: -18, bottom: "22%", left: "16%", size: "w-12 sm:w-16" },
  { x: 165, y: 135, rot: 36, bottom: "20%", right: "15%", size: "w-14 sm:w-18" },
  { x: -85, y: -210, rot: 14, top: "8%", left: "36%", size: "w-12 sm:w-14" },
  { x: 95, y: 195, rot: -22, bottom: "12%", right: "32%", size: "w-12 sm:w-15" },
];

export function AnatomySection() {
  const { activeSlug, setActiveSlug, scrollToId } = useAtelier();
  const [focusPart, setFocusPart] = useState<AnatomyFocus>("all");
  const flower = FLOWER_UNIVERSE_BY_SLUG[activeSlug];
  const sectionRef = useRef<HTMLElement>(null);
  const stemRef = useRef<HTMLImageElement>(null);
  const stemFocusRef = useRef<HTMLDivElement>(null);

  // Smooth specimen entrance & interactive anatomical zoom focus
  useEffect(() => {
    const ctx = gsap.context(() => {
      if (stemRef.current) {
        gsap.fromTo(
          stemRef.current,
          { opacity: 0.35, scale: 0.92 },
          { opacity: 1, scale: 1, duration: 0.55, ease: "power2.out" },
        );
      }
    }, sectionRef);
    return () => ctx.revert();
  }, [activeSlug]);

  useEffect(() => {
    if (!stemFocusRef.current) return;
    const focusTransforms: Record<AnatomyFocus, { y: number; scale: number }> = {
      all: { y: 0, scale: 1 },
      corolla: { y: 78, scale: 1.28 },
      foliage: { y: -12, scale: 1.18 },
      stem: { y: -95, scale: 1.25 },
    };
    const target = focusTransforms[focusPart];
    const ctx = gsap.context(() => {
      gsap.to(stemFocusRef.current, {
        y: target.y,
        scale: target.scale,
        duration: 0.55,
        ease: "power3.out",
      });
    }, sectionRef);
    return () => ctx.revert();
  }, [focusPart]);

  useEffect(() => {
    const ctx = gsap.context(() => {
      if (stemRef.current) {
        gsap.fromTo(
          stemRef.current,
          { y: 40, scale: 0.94 },
          {
            y: -24,
            scale: 1.03,
            ease: "none",
            scrollTrigger: {
              trigger: sectionRef.current,
              start: "top 80%",
              end: "bottom 25%",
              scrub: 0.9,
              invalidateOnRefresh: true,
            },
          },
        );
      }

      const orbitNodes = gsap.utils.toArray<HTMLElement>(".anatomy-orbit-petal");
      orbitNodes.forEach((node, idx) => {
        const vector = ANATOMY_PETAL_ORBITS[idx % ANATOMY_PETAL_ORBITS.length];
        gsap.fromTo(
          node,
          { x: 0, y: 0, rotation: 0, opacity: 0.35, scale: 0.72 },
          {
            x: vector.x * 0.45,
            y: vector.y * 0.45,
            rotation: vector.rot,
            opacity: 0.96,
            scale: 1,
            ease: "none",
            scrollTrigger: {
              trigger: sectionRef.current,
              start: "top 75%",
              end: "center 35%",
              scrub: 0.85,
              invalidateOnRefresh: true,
            },
          },
        );
      });
    }, sectionRef);

    return () => ctx.revert();
  }, [activeSlug]);

  const studyPetals = flower.petalPaths.slice(0, ANATOMY_PETAL_ORBITS.length);

  return (
    <section
      id="anatomy"
      ref={sectionRef}
      className="relative py-24 md:py-32 bg-obsidian text-ivory overflow-hidden border-t border-white/10"
    >
      <div
        className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 h-[540px] w-[540px] rounded-full blur-3xl opacity-25 transition-colors duration-700"
        style={{ backgroundColor: flower.themeBg }}
      />

      <div className="relative mx-auto max-w-7xl px-6 md:px-10 space-y-14">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="space-y-3 max-w-2xl">
            <p className="font-mono text-[11px] uppercase tracking-[0.24em] text-brass">
              Botanical Stem Anatomy
            </p>
            <h2 className="font-serif text-4xl sm:text-5xl leading-tight">
              Single-Stem{" "}
              <span className="italic font-normal text-parchment">Dissection</span>{" "}
              & Petal Orbit
            </h2>
            <p className="text-sm sm:text-base text-ivory/70 leading-relaxed">
              Every specimen is photographed stem-by-stem and paired with its real
              deconstructed petals. Scroll to watch the corolla disperse around the
              vertical axis.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            {FLOWER_UNIVERSES.map((item) => {
              const active = item.slug === activeSlug;
              return (
                <button
                  key={item.slug}
                  type="button"
                  onClick={() => setActiveSlug(item.slug)}
                  className={`rounded-full px-3.5 py-1.5 font-mono text-[11px] uppercase tracking-wider transition-all cursor-pointer ${
                    active
                      ? "bg-ivory text-obsidian font-medium"
                      : "border border-ivory/20 text-ivory/75 hover:border-ivory/50 hover:text-ivory"
                  }`}
                >
                  {item.index} · {item.shortName}
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 lg:gap-10 items-center">
          <div className="md:col-span-6 lg:col-span-4 space-y-4 sm:space-y-5 order-2 lg:order-1">
            <button
              type="button"
              onClick={() => setFocusPart((p) => (p === "corolla" ? "all" : "corolla"))}
              className={`w-full text-left rounded-2xl border p-4 sm:p-5 space-y-2 transition-colors duration-300 cursor-pointer ${
                focusPart === "corolla"
                  ? "border-brass bg-white/[0.08]"
                  : "border-ivory/12 bg-white/[0.03] hover:border-ivory/35"
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="font-mono text-[10px] uppercase tracking-[0.22em] text-brass">
                  01 · Corolla Structure
                </span>
                <span className="font-mono text-[9px] uppercase tracking-wider text-ivory/50">
                  {focusPart === "corolla" ? "Focused" : "Tap to Focus"}
                </span>
              </div>
              <p className="text-sm leading-relaxed text-ivory/85">
                {flower.anatomyNotes.corolla}
              </p>
            </button>

            <button
              type="button"
              onClick={() => setFocusPart((p) => (p === "foliage" ? "all" : "foliage"))}
              className={`w-full text-left rounded-2xl border p-4 sm:p-5 space-y-2 transition-colors duration-300 cursor-pointer ${
                focusPart === "foliage"
                  ? "border-brass bg-white/[0.08]"
                  : "border-ivory/12 bg-white/[0.03] hover:border-ivory/35"
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="font-mono text-[10px] uppercase tracking-[0.22em] text-brass">
                  02 · Foliage & Collar
                </span>
                <span className="font-mono text-[9px] uppercase tracking-wider text-ivory/50">
                  {focusPart === "foliage" ? "Focused" : "Tap to Focus"}
                </span>
              </div>
              <p className="text-sm leading-relaxed text-ivory/85">
                {flower.anatomyNotes.foliage}
              </p>
            </button>

            <button
              type="button"
              onClick={() => setFocusPart((p) => (p === "stem" ? "all" : "stem"))}
              className={`w-full text-left rounded-2xl border p-4 sm:p-5 space-y-2 transition-colors duration-300 cursor-pointer ${
                focusPart === "stem"
                  ? "border-brass bg-white/[0.08]"
                  : "border-ivory/12 bg-white/[0.03] hover:border-ivory/35"
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="font-mono text-[10px] uppercase tracking-[0.22em] text-brass">
                  03 · Stem Architecture
                </span>
                <span className="font-mono text-[9px] uppercase tracking-wider text-ivory/50">
                  {focusPart === "stem" ? "Focused" : "Tap to Focus"}
                </span>
              </div>
              <p className="text-sm leading-relaxed text-ivory/85">
                {flower.anatomyNotes.stem}
              </p>
            </button>
          </div>

          <div className="md:col-span-6 lg:col-span-5 order-1 lg:order-2">
            <div
              onClick={() => setFocusPart("all")}
              className="relative mx-auto h-[370px] sm:h-[460px] lg:h-[540px] max-w-[460px] rounded-[2rem] border border-ivory/12 bg-[#1D201B] flex items-center justify-center overflow-hidden p-6 sm:p-8 cursor-pointer"
            >
              <div className="pointer-events-none absolute inset-y-8 left-1/2 w-px bg-gradient-to-b from-transparent via-ivory/15 to-transparent" />
              <div className="pointer-events-none absolute inset-x-8 top-1/2 h-px bg-gradient-to-r from-transparent via-ivory/15 to-transparent" />

              {studyPetals.map((petalPath, idx) => {
                const pos = ANATOMY_PETAL_ORBITS[idx];
                return (
                  <img
                    key={petalPath}
                    src={petalPath}
                    alt={`${flower.universeTitle} anatomical petal ${idx + 1}`}
                    className={`anatomy-orbit-petal pointer-events-none absolute ${pos.size} h-auto object-contain drop-shadow-[0_12px_20px_rgba(0,0,0,0.45)]`}
                    style={{
                      top: pos.top,
                      left: pos.left,
                      right: pos.right,
                      bottom: pos.bottom,
                      willChange: "transform, opacity",
                    }}
                  />
                );
              })}

              <div
                ref={stemFocusRef}
                className="relative z-10 h-full w-full flex items-center justify-center"
                style={{ willChange: "transform" }}
              >
                <img
                  ref={stemRef}
                  key={flower.flower.path}
                  src={flower.flower.path}
                  alt={`${flower.universeTitle} single stem`}
                  className="max-h-[86%] w-auto object-contain drop-shadow-[0_24px_40px_rgba(0,0,0,0.55)]"
                  style={{ willChange: "transform" }}
                />
              </div>

              <span className="absolute bottom-4 left-5 font-mono text-[10px] uppercase tracking-[0.2em] text-ivory/55">
                Single Stem · {flower.flower.width}×{flower.flower.height}px
              </span>
            </div>
          </div>

          <div className="md:col-span-12 lg:col-span-3 order-3 space-y-6">
            <div className="space-y-2 border-b border-ivory/12 pb-5">
              <div className="font-mono text-[10px] uppercase tracking-[0.22em] text-ivory/55">
                Active Specimen
              </div>
              <h3 className="font-serif text-3xl text-ivory">
                {flower.universeTitle}
              </h3>
              <p className="font-serif italic text-lg text-parchment/85">
                {flower.latinName}
              </p>
            </div>

            <dl className="space-y-4 text-sm">
              <div className="flex items-baseline justify-between gap-4 border-b border-ivory/10 pb-2.5">
                <dt className="font-mono text-[10px] uppercase tracking-[0.2em] text-ivory/55">
                  Family
                </dt>
                <dd className="text-ivory/90">{flower.family}</dd>
              </div>
              <div className="flex items-baseline justify-between gap-4 border-b border-ivory/10 pb-2.5">
                <dt className="font-mono text-[10px] uppercase tracking-[0.2em] text-ivory/55">
                  Season
                </dt>
                <dd className="text-ivory/90 text-right">{flower.season}</dd>
              </div>
              <div className="flex items-baseline justify-between gap-4 border-b border-ivory/10 pb-2.5">
                <dt className="font-mono text-[10px] uppercase tracking-[0.2em] text-ivory/55">
                  Petal Archive
                </dt>
                <dd className="font-mono text-brass">{flower.petalCount} Petals</dd>
              </div>
            </dl>

            <button
              type="button"
              onClick={() => scrollToId("bespoke")}
              className="w-full rounded-full border border-ivory/25 py-3.5 font-mono text-[11px] uppercase tracking-[0.2em] text-ivory hover:bg-ivory hover:text-obsidian transition-colors cursor-pointer"
            >
              Compose & Wrap Bouquet →
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
