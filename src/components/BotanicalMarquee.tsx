"use client";

import React from "react";
import { FLOWER_UNIVERSES } from "@/data/flowers";

export function BotanicalMarquee() {
  const items = [...FLOWER_UNIVERSES, ...FLOWER_UNIVERSES];

  return (
    <div className="relative overflow-hidden border-y border-white/12 bg-obsidian text-ivory py-3.5 select-none">
      <div className="flex w-max animate-bloom-marquee items-center gap-10 whitespace-nowrap">
        {items.map((flower, idx) => (
          <div key={`${flower.slug}-${idx}`} className="flex items-center gap-10">
            <div className="flex items-center gap-3">
              <span
                className="h-1.5 w-1.5 rounded-full"
                style={{ backgroundColor: flower.themeAccent }}
              />
              <span className="font-serif italic text-lg text-ivory">
                {flower.universeTitle}
              </span>
              <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-ivory/60">
                {flower.latinName} · {flower.petalCount} Petals
              </span>
            </div>
            <span className="text-ivory/25 font-mono text-xs">/</span>
          </div>
        ))}
      </div>
    </div>
  );
}
