"use client";

import React, { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { FLOWER_UNIVERSES } from "@/data/flowers";
import { useAtelier } from "./AtelierContext";

gsap.registerPlugin(ScrollTrigger);

export function CollectionSection() {
  const { setActiveSlug, scrollToId } = useAtelier();
  const sectionRef = useRef<HTMLElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const progressBarRef = useRef<HTMLDivElement>(null);
  const [visiblePanelIdx, setVisiblePanelIdx] = useState(0);

  useEffect(() => {
    const ctx = gsap.context(() => {
      const section = sectionRef.current;
      const track = trackRef.current;
      if (!section || !track) return;

      const getScrollDistance = () => Math.max(0, track.scrollWidth - window.innerWidth);

      const tween = gsap.to(track, {
        x: () => -getScrollDistance(),
        ease: "none",
        scrollTrigger: {
          trigger: section,
          pin: true,
          scrub: 0.9,
          start: "top top",
          end: () => `+=${Math.max(window.innerHeight * 3.5, getScrollDistance())}`,
          invalidateOnRefresh: true,
          anticipatePin: 1,
          onUpdate: (self) => {
            const idx = Math.min(
              FLOWER_UNIVERSES.length - 1,
              Math.max(0, Math.round(self.progress * (FLOWER_UNIVERSES.length - 1))),
            );
            setVisiblePanelIdx(idx);
            if (progressBarRef.current) {
              progressBarRef.current.style.transform = `scaleX(${Math.max(0.05, self.progress)})`;
            }
          },
        },
      });

      // Subtle parallax nudge on each bouquet inside its horizontal panel
      const bouquets = gsap.utils.toArray<HTMLElement>(".h-panel-bouquet");
      bouquets.forEach((bouquet) => {
        gsap.fromTo(
          bouquet,
          { scale: 0.92, y: 18 },
          {
            scale: 1.03,
            y: -12,
            ease: "none",
            scrollTrigger: {
              trigger: bouquet.closest(".h-collection-panel") as HTMLElement,
              containerAnimation: tween,
              start: "left right",
              end: "right left",
              scrub: true,
            },
          },
        );
      });
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  const currentUniverse = FLOWER_UNIVERSES[visiblePanelIdx] ?? FLOWER_UNIVERSES[0];

  return (
    <section
      id="collection"
      ref={sectionRef}
      className="relative h-[100svh] w-full overflow-hidden bg-obsidian text-ivory"
    >
      {/* Pinned Editorial Header Overlay */}
      <div className="pointer-events-none absolute top-14 sm:top-18 inset-x-0 z-30 px-4 sm:px-6 md:px-10">
        <div className="mx-auto max-w-7xl flex flex-col sm:flex-row sm:items-end justify-between gap-1.5 sm:gap-2 border-b border-white/15 pb-2.5 sm:pb-3.5">
          <div>
            <p className="font-mono text-[9px] sm:text-[10px] uppercase tracking-[0.24em] text-ivory/65">
              Pinned Collection · Horizontal Study
            </p>
            <h2 className="font-serif text-xl sm:text-3xl md:text-4xl tracking-[-0.01em] text-ivory">
              Six flowers.{" "}
              <span className="italic font-normal text-ivory/85">
                Infinite feelings.
              </span>
            </h2>
          </div>

          <div className="flex items-center gap-4">
            <span className="font-mono text-[10px] sm:text-xs tracking-[0.2em] text-ivory/85">
              {currentUniverse.index} / 06 — {currentUniverse.universeTitle}
            </span>
            <div className="hidden sm:block w-24 h-[2px] bg-white/20 overflow-hidden rounded-full">
              <div
                ref={progressBarRef}
                className="h-full w-full bg-ivory origin-left"
                style={{ transform: "scaleX(0.05)" }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Horizontal Scrubbed Track */}
      <div
        ref={trackRef}
        className="flex h-full w-max flex-nowrap"
        style={{ willChange: "transform" }}
      >
        {FLOWER_UNIVERSES.map((universe) => {
          const panelPetals = universe.petalPaths.slice(0, 3);
          return (
            <article
              key={universe.slug}
              style={{
                background: `radial-gradient(circle at 68% 48%, ${universe.themeBg} 0%, ${universe.themeBgDeep} 72%, #141713 100%)`,
              }}
              className="h-collection-panel relative h-[100svh] w-screen shrink-0 flex items-center justify-center px-5 sm:px-8 md:px-12 pt-28 sm:pt-32 md:pt-24 pb-6 sm:pb-10 overflow-hidden"
            >
              {/* Huge Index Watermark */}
              <span
                aria-hidden="true"
                className="pointer-events-none absolute -bottom-6 md:-bottom-10 right-4 sm:right-12 font-serif text-[34vw] md:text-[24vw] leading-none text-white/[0.06] select-none"
              >
                {universe.index}
              </span>

              <div className="relative z-10 mx-auto max-w-7xl w-full grid grid-cols-1 md:grid-cols-12 gap-4 sm:gap-6 md:gap-8 lg:gap-10 items-center">
                {/* Bouquet Visual Stage */}
                <div className="md:col-span-6 relative flex items-center justify-center h-[30svh] sm:h-[36svh] md:h-[52svh] lg:h-[64svh]">
                  <div
                    className="pointer-events-none absolute inset-10 rounded-full blur-3xl opacity-70"
                    style={{ backgroundColor: universe.themeGlow }}
                  />

                  {panelPetals.map((petalPath, pIdx) => (
                    <img
                      key={petalPath}
                      src={petalPath}
                      alt=""
                      className="pointer-events-none absolute w-10 sm:w-14 lg:w-16 h-auto object-contain opacity-80 drop-shadow-[0_12px_18px_rgba(0,0,0,0.3)]"
                      style={{
                        top: pIdx === 0 ? "8%" : pIdx === 1 ? "22%" : undefined,
                        bottom: pIdx === 2 ? "10%" : undefined,
                        left: pIdx === 0 ? "12%" : pIdx === 2 ? "18%" : undefined,
                        right: pIdx === 1 ? "12%" : undefined,
                        transform: `rotate(${pIdx === 0 ? -24 : pIdx === 1 ? 30 : -14}deg)`,
                      }}
                    />
                  ))}

                  <img
                    src={universe.bouquet.path}
                    alt={universe.universeTitle}
                    onClick={(e) => {
                      gsap.fromTo(
                        e.currentTarget,
                        { scale: 1, rotation: 0 },
                        {
                          keyframes: [
                            { scale: 1.05, rotation: -1.8, duration: 0.16, ease: "power2.out" },
                            { scale: 1, rotation: 0, duration: 0.36, ease: "power2.out" },
                          ],
                          overwrite: "auto",
                        },
                      );
                    }}
                    className="h-panel-bouquet relative z-10 max-h-full max-w-[84%] object-contain drop-shadow-[0_28px_48px_rgba(0,0,0,0.4)] cursor-pointer"
                    style={{ willChange: "transform" }}
                  />
                </div>

                {/* Editorial Story Copy */}
                <div className="md:col-span-6 space-y-2.5 sm:space-y-4 lg:space-y-6 text-center md:text-left">
                  <div className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/[0.06] px-3 py-1">
                    <span
                      className="h-2 w-2 rounded-full"
                      style={{ backgroundColor: universe.themeAccent }}
                    />
                    <span className="font-mono text-[9px] sm:text-[10px] uppercase tracking-[0.22em] text-ivory/85">
                      Chapter {universe.index} · {universe.family}
                    </span>
                  </div>

                  <div className="space-y-1">
                    <h3 className="font-serif text-3xl sm:text-4xl md:text-5xl lg:text-6xl leading-[0.98] text-ivory">
                      {universe.universeTitle}
                    </h3>
                    <p className="font-serif italic text-base sm:text-xl lg:text-2xl text-ivory/75">
                      {universe.latinName}
                    </p>
                  </div>

                  <p className="max-w-xl mx-auto md:mx-0 text-xs sm:text-base lg:text-lg leading-relaxed text-ivory/85 line-clamp-3 sm:line-clamp-none">
                    {universe.poeticLine}
                  </p>

                  <div className="hidden sm:flex flex-wrap items-center justify-center md:justify-start gap-x-4 gap-y-1 pt-1 font-mono text-[10px] lg:text-[11px] uppercase tracking-[0.16em] text-ivory/70">
                    <span>{universe.origin}</span>
                    <span>·</span>
                    <span>{universe.fragranceNotes}</span>
                  </div>

                  <div className="flex flex-wrap items-center justify-center md:justify-start gap-2.5 sm:gap-3 pt-1 sm:pt-2">
                    <button
                      type="button"
                      onClick={() => {
                        setActiveSlug(universe.slug);
                        scrollToId("anatomy");
                      }}
                      className="rounded-full bg-ivory text-obsidian px-5 py-2.5 sm:px-6 sm:py-3 font-mono text-[10px] sm:text-[11px] uppercase tracking-[0.18em] hover:bg-parchment transition-colors cursor-pointer"
                    >
                      Dissect Stem ↓
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setActiveSlug(universe.slug);
                        scrollToId("hero");
                      }}
                      className="rounded-full border border-white/25 px-5 py-2.5 sm:px-6 sm:py-3 font-mono text-[10px] sm:text-[11px] uppercase tracking-[0.18em] text-ivory hover:bg-white/10 transition-colors cursor-pointer"
                    >
                      Open in Hero ↑
                    </button>
                  </div>
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
