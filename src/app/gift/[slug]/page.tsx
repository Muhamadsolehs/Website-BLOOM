import React, { Suspense } from "react";
import type { Metadata } from "next";
import { GiftExperience } from "@/components/GiftExperience";

export const metadata: Metadata = {
  title: "A Gift For You — bloom.",
  description:
    "A bespoke hand-tied floral bouquet and romantic musical dedication crafted with bloom.",
};

export default async function CustomGiftSlugPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  return (
    <Suspense
      fallback={
        <div className="min-h-[100svh] bg-obsidian text-ivory flex flex-col items-center justify-center gap-3">
          <div className="font-serif text-4xl lowercase">bloom.</div>
          <div className="font-mono text-[10px] uppercase tracking-[0.24em] text-ivory/60">
            Preparing your bouquet...
          </div>
        </div>
      }
    >
      <GiftExperience routeSlug={slug} />
    </Suspense>
  );
}
