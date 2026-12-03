"use client";

import React, { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { FLOWER_UNIVERSES } from "@/data/flowers";
import { useAtelier } from "./AtelierContext";

gsap.registerPlugin(ScrollTrigger);

export function GrandFinaleSection() {
  const { setActiveSlug, scrollToId } = useAtelier();
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      const cards = gsap.utils.toArray<HTMLElement>(".finale-bouquet-card");
      gsap.fromTo(
        cards,
        { y: 36, opacity: 0, scale: 0.94 },
        {
          y: 0,
          opacity: 1,
          scale: 1,
          duration: 0.8,
          stagger: 0.08,
          ease: "power3.out",
          clearProps: "opacity,transform",
          scrollTrigger: {
            trigger: ".finale-grid",
            start: "top 88%",
            once: true,
          },
        },
      );

      const floaters = gsap.utils.toArray<HTMLElement>(".finale-floating-petal");
      floaters.forEach((el, idx) => {
        gsap.to(el, {
          y: idx % 2 === 0 ? -14 : 14,
          rotation: idx % 2 === 0 ? "+=10" : "-=10",
          duration: 3.4 + idx * 0.35,
          repeat: -1,
          yoyo: true,
          ease: "sine.inOut",
        });
      });
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={sectionRef}
      className="relative py-24 md:py-32 bg-[#1D201B] text-ivory overflow-hidden border-t border-white/10"
    >
      {/* Floating Campaign Petals */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        {FLOWER_UNIVERSES.map((u, idx) => (
          <img
            key={`finale-petal-${u.slug}`}
            src={u.petalPaths[0]}
            alt=""
            className="finale-floating-petal absolute w-12 sm:w-16 h-auto object-contain opacity-75 drop-shadow-[0_12px_20px_rgba(0,0,0,0.4)]"
            style={{
              top: `${10 + ((idx * 17) % 72)}%`,
              left: idx % 2 === 0 ? `${4 + idx * 5}%` : undefined,
              right: idx % 2 === 1 ? `${4 + idx * 4}%` : undefined,
              willChange: "transform",
            }}
          />
        ))}
      </div>

      <div className="relative z-10 mx-auto max-w-7xl px-6 md:px-10 space-y-14">
        <div className="text-center space-y-3 max-w-2xl mx-auto">
          <p className="font-mono text-[11px] uppercase tracking-[0.28em] text-brass">
            Grand Final Campaign
          </p>
          <h2 className="font-serif text-4xl sm:text-6xl leading-[0.98] text-ivory">
            The Art of <span className="italic font-normal">Six Universes</span>
          </h2>
          <p className="text-sm sm:text-base text-ivory/70">
            All six signature hand-tied bouquets united on one quiet stage. Tap any
            bouquet to revisit its universe at the top.
          </p>
        </div>

        {/* All 6 Bouquets Ensemble (2x3 on mobile 9:16, 3x2 on tablet & desktop) */}
        <div className="finale-grid grid grid-cols-2 md:grid-cols-3 gap-3 sm:gap-5 lg:gap-7">
          {FLOWER_UNIVERSES.map((universe) => (
            <button
              key={universe.slug}
              type="button"
              onClick={() => {
                setActiveSlug(universe.slug);
                scrollToId("hero");
              }}
              style={{
                background: `radial-gradient(circle at 50% 45%, ${universe.themeBg}99 0%, #171916 88%)`,
              }}
              className="finale-bouquet-card group relative rounded-2xl sm:rounded-3xl border border-white/12 p-3.5 sm:p-5 lg:p-7 flex flex-col items-center justify-between gap-3 sm:gap-4 text-center hover:border-white/35 transition-colors duration-300 cursor-pointer"
            >
              <div className="w-full flex items-center justify-between font-mono text-[9px] sm:text-[10px] uppercase tracking-[0.18em] text-ivory/65">
                <span>{universe.index}</span>
                <span className="hidden sm:inline">{universe.shortName}</span>
              </div>

              <div className="h-32 sm:h-48 lg:h-60 w-full flex items-center justify-center">
                <img
                  src={universe.bouquet.path}
                  alt={universe.universeTitle}
                  className="max-h-full max-w-full object-contain transition-transform duration-500 group-hover:scale-106 drop-shadow-[0_22px_34px_rgba(0,0,0,0.45)]"
                />
              </div>

              <div>
                <div className="font-serif text-base sm:text-xl lg:text-2xl text-ivory leading-tight">
                  {universe.universeTitle}
                </div>
                <div className="font-serif italic text-[11px] sm:text-sm text-ivory/65 line-clamp-1">
                  {universe.latinName}
                </div>
              </div>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
