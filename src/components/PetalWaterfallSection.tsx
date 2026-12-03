"use client";

import React, { useEffect, useMemo, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { FLOWER_UNIVERSES } from "@/data/flowers";

gsap.registerPlugin(ScrollTrigger);

const WATERFALL_POSITIONS = [
  { left: "4%", top: "-8%", size: "w-14 sm:w-20", speed: 1.35, rot: 140 },
  { left: "12%", top: "14%", size: "w-10 sm:w-14", speed: 0.9, rot: -110 },
  { left: "21%", top: "-14%", size: "w-16 sm:w-24", speed: 1.5, rot: 210 },
  { left: "31%", top: "6%", size: "w-12 sm:w-16", speed: 1.05, rot: -180 },
  { left: "42%", top: "-12%", size: "w-14 sm:w-20", speed: 1.4, rot: 165 },
  { left: "54%", top: "18%", size: "w-10 sm:w-14", speed: 0.85, rot: -140 },
  { left: "65%", top: "-10%", size: "w-16 sm:w-22", speed: 1.45, rot: 190 },
  { left: "76%", top: "10%", size: "w-12 sm:w-16", speed: 1.0, rot: -200 },
  { left: "86%", top: "-16%", size: "w-14 sm:w-20", speed: 1.3, rot: 155 },
  { left: "92%", top: "24%", size: "w-10 sm:w-16", speed: 1.1, rot: -135 },
  { left: "8%", top: "48%", size: "w-16 sm:w-22", speed: 1.4, rot: 220 },
  { left: "26%", top: "42%", size: "w-12 sm:w-16", speed: 0.95, rot: -160 },
  { left: "48%", top: "54%", size: "w-14 sm:w-20", speed: 1.25, rot: 185 },
  { left: "70%", top: "46%", size: "w-16 sm:w-22", speed: 1.45, rot: -210 },
  { left: "84%", top: "56%", size: "w-12 sm:w-18", speed: 1.05, rot: 145 },
  { left: "16%", top: "74%", size: "w-14 sm:w-18", speed: 1.2, rot: -175 },
  { left: "38%", top: "78%", size: "w-16 sm:w-24", speed: 1.5, rot: 205 },
  { left: "60%", top: "72%", size: "w-12 sm:w-16", speed: 0.95, rot: -150 },
];

export function PetalWaterfallSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const headlineRef = useRef<HTMLDivElement>(null);

  const waterfallPetals = useMemo(() => {
    return WATERFALL_POSITIONS.map((pos, idx) => {
      const universe = FLOWER_UNIVERSES[idx % FLOWER_UNIVERSES.length];
      const petalPath = universe.petalPaths[idx % universe.petalPaths.length];
      return { ...pos, petalPath, slug: universe.slug };
    });
  }, []);

  useEffect(() => {
    const ctx = gsap.context(() => {
      const petals = gsap.utils.toArray<HTMLElement>(".waterfall-petal");
      petals.forEach((petal, idx) => {
        const spec = WATERFALL_POSITIONS[idx % WATERFALL_POSITIONS.length];
        gsap.fromTo(
          petal,
          { y: -90, rotation: 0 },
          {
            y: 260 * spec.speed,
            rotation: spec.rot,
            ease: "none",
            scrollTrigger: {
              trigger: sectionRef.current,
              start: "top bottom",
              end: "bottom top",
              scrub: 0.85,
              invalidateOnRefresh: true,
            },
          },
        );
      });

      if (headlineRef.current) {
        gsap.fromTo(
          headlineRef.current,
          { opacity: 0.15, scale: 0.94, y: 30 },
          {
            opacity: 1,
            scale: 1,
            y: 0,
            ease: "none",
            scrollTrigger: {
              trigger: sectionRef.current,
              start: "top 75%",
              end: "center 48%",
              scrub: 0.8,
              invalidateOnRefresh: true,
            },
          },
        );
      }
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      id="finale"
      ref={sectionRef}
      className="relative min-h-[105svh] bg-linen text-ink overflow-hidden flex items-center justify-center px-6 py-28"
    >
      {/* Cascading Waterfall Petals */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        {waterfallPetals.map((item, idx) => (
          <img
            key={`${item.slug}-wf-${idx}`}
            src={item.petalPath}
            alt=""
            className={`waterfall-petal absolute ${item.size} h-auto object-contain opacity-90 drop-shadow-[0_14px_22px_rgba(28,31,26,0.14)]`}
            style={{
              left: item.left,
              top: item.top,
              willChange: "transform",
            }}
          />
        ))}
      </div>

      {/* Centered Editorial Reveal */}
      <div
        ref={headlineRef}
        className="relative z-10 text-center space-y-3 sm:space-y-4 max-w-3xl bg-ivory/78 backdrop-blur-sm rounded-[1.75rem] sm:rounded-[2rem] border border-ink/10 px-6 py-10 sm:px-14 sm:py-16 shadow-[0_24px_70px_rgba(28,31,26,0.06)]"
      >
        <p className="font-mono text-[10px] sm:text-[11px] uppercase tracking-[0.26em] text-moss">
          Interlude · Petal Waterfall
        </p>
        <h2 className="font-serif text-4xl sm:text-6xl md:text-7xl leading-[0.95] tracking-[-0.02em] text-ink">
          Let life <span className="italic font-normal text-moss">bloom.</span>
        </h2>
        <p className="text-sm sm:text-base text-sage max-w-md mx-auto">
          Every petal carries the light, moisture, and stillness of the season it was
          gathered in.
        </p>
      </div>
    </section>
  );
}
