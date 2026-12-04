"use client";

import React, { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { FLOWER_UNIVERSES } from "@/data/flowers";
import { useAtelier } from "./AtelierContext";

gsap.registerPlugin(ScrollTrigger);

export function Footer() {
  const { setActiveSlug, scrollToId } = useAtelier();
  const footerRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      const stems = gsap.utils.toArray<HTMLElement>(".footer-growing-stem");
      gsap.fromTo(
        stems,
        { yPercent: 60, opacity: 0.2, scale: 0.9 },
        {
          yPercent: 0,
          opacity: 1,
          scale: 1,
          stagger: 0.08,
          ease: "power2.out",
          scrollTrigger: {
            trigger: footerRef.current,
            start: "top 85%",
            end: "bottom bottom",
            scrub: 0.9,
            invalidateOnRefresh: true,
          },
        },
      );
    }, footerRef);

    return () => ctx.revert();
  }, []);

  return (
    <footer
      ref={footerRef}
      className="relative bg-[#121411] text-ivory pt-20 sm:pt-28 pb-0 overflow-hidden border-t border-white/10"
    >
      <div className="relative z-20 mx-auto max-w-7xl px-6 md:px-10 text-center space-y-6">
        <p className="font-mono text-[11px] uppercase tracking-[0.28em] text-brass">
          bloom. — The Art of Flowers
        </p>

        {/* Giant Immersive Wordmark */}
        <div className="font-serif text-[23vw] sm:text-[18vw] lg:text-[13.5rem] leading-[0.82] tracking-[-0.04em] lowercase text-ivory select-none">
          bloom.
        </div>

        <p className="font-serif italic text-2xl sm:text-4xl text-parchment/90 pt-2">
          Good things grow with love.
        </p>

        <div className="flex flex-wrap items-center justify-center gap-4 pt-2 font-mono text-[10px] uppercase tracking-[0.22em] text-ivory/55">
          {FLOWER_UNIVERSES.map((u) => (
            <button
              key={u.slug}
              type="button"
              onClick={() => {
                setActiveSlug(u.slug);
                scrollToId("hero");
              }}
              className="hover:text-ivory transition-colors cursor-pointer"
            >
              {u.universeTitle}
            </button>
          ))}
        </div>
      </div>

      {/* Single Flowers Growing Upward from the Bottom Edge */}
      <div className="relative z-10 mt-8 sm:mt-14 mx-auto max-w-6xl px-2 sm:px-4 flex items-end justify-center gap-1 sm:gap-4 md:gap-5 h-36 sm:h-56 md:h-72 overflow-hidden">
        {FLOWER_UNIVERSES.map((u, idx) => (
          <img
            key={`footer-stem-${u.slug}`}
            src={u.flower.path}
            alt={u.shortName}
            onClick={(e) => {
              const baseRot = (idx - 2.5) * 2.5;
              gsap.fromTo(
                e.currentTarget,
                { rotation: baseRot },
                {
                  keyframes: [
                    { rotation: baseRot - 5, y: -6, duration: 0.18, ease: "power2.out" },
                    { rotation: baseRot + 4, y: -2, duration: 0.22, ease: "sine.inOut" },
                    { rotation: baseRot, y: 0, duration: 0.32, ease: "power2.out" },
                  ],
                  overwrite: "auto",
                },
              );
            }}
            className="footer-growing-stem h-32 sm:h-52 md:h-68 w-auto max-w-[16%] object-contain object-bottom drop-shadow-[0_-10px_24px_rgba(0,0,0,0.5)] cursor-pointer"
            style={{
              transform: `rotate(${(idx - 2.5) * 2.5}deg)`,
              willChange: "transform, opacity",
            }}
          />
        ))}
      </div>
    </footer>
  );
}
