"use client";

import React, { useEffect, useRef } from "react";
import gsap from "gsap";

interface PetalTapRippleProps {
  petalPaths: string[];
}

const POOL_SIZE = 12;
const PETALS_PER_TAP = 3;

/**
 * Lightweight pooled click/tap micro-burst using real extracted petals.
 * Uses a fixed 12-node DOM pool and GPU-only transform/opacity animations (zero React re-renders).
 */
export function PetalTapRipple({ petalPaths }: PetalTapRippleProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const spriteRefs = useRef<(HTMLImageElement | null)[]>([]);
  const poolCursorRef = useRef(0);
  const pathsRef = useRef(petalPaths);

  useEffect(() => {
    pathsRef.current = petalPaths;
  }, [petalPaths]);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reducedMotion) return;

    const ctx = gsap.context(() => {}, containerRef);

    const onPointerDown = (e: PointerEvent) => {
      // Skip non-primary mouse clicks
      if (e.pointerType === "mouse" && e.button !== 0) return;
      const paths = pathsRef.current;
      if (!paths || paths.length === 0) return;

      for (let i = 0; i < PETALS_PER_TAP; i++) {
        const slot = poolCursorRef.current % POOL_SIZE;
        poolCursorRef.current += 1;
        const img = spriteRefs.current[slot];
        if (!img) continue;

        img.src = paths[(slot + i) % paths.length];

        const angle = (Math.PI * 2 * i) / PETALS_PER_TAP + (Math.random() - 0.5) * 0.9;
        const dist = 28 + Math.random() * 34;
        const dx = Math.cos(angle) * dist;
        const dy = Math.sin(angle) * dist - 14;
        const rot = (Math.random() - 0.5) * 140;

        gsap.fromTo(
          img,
          {
            x: e.clientX - 16,
            y: e.clientY - 16,
            scale: 0.35,
            rotation: rot * 0.3,
            opacity: 0.92,
          },
          {
            x: e.clientX - 16 + dx,
            y: e.clientY - 16 + dy,
            scale: 0.95,
            rotation: rot,
            opacity: 0,
            duration: 0.68,
            ease: "power2.out",
            overwrite: "auto",
          },
        );
      }
    };

    window.addEventListener("pointerdown", onPointerDown, { passive: true });
    return () => {
      window.removeEventListener("pointerdown", onPointerDown);
      ctx.revert();
    };
  }, []);

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-50 overflow-hidden"
    >
      {Array.from({ length: POOL_SIZE }).map((_, idx) => (
        <img
          key={idx}
          ref={(el) => {
            spriteRefs.current[idx] = el;
          }}
          src={petalPaths[idx % Math.max(1, petalPaths.length)] ?? ""}
          alt=""
          className="absolute top-0 left-0 w-8 h-8 object-contain opacity-0"
          style={{ willChange: "transform, opacity" }}
        />
      ))}
    </div>
  );
}
