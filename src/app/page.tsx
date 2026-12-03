import { AtelierProvider } from "@/components/AtelierContext";
import { SmoothScrollProvider } from "@/components/SmoothScrollProvider";
import { Navbar } from "@/components/Navbar";
import { HeroSection } from "@/components/HeroSection";
import { BotanicalMarquee } from "@/components/BotanicalMarquee";
import { CollectionSection } from "@/components/CollectionSection";
import { AnatomySection } from "@/components/AnatomySection";
import { BespokeSection } from "@/components/BespokeSection";
import { PetalWaterfallSection } from "@/components/PetalWaterfallSection";
import { GrandFinaleSection } from "@/components/GrandFinaleSection";
import { Footer } from "@/components/Footer";

export default function Home() {
  return (
    <SmoothScrollProvider>
      <AtelierProvider>
        <div className="min-h-screen flex flex-col bg-obsidian text-ivory">
          <Navbar />
          <main className="flex-1">
            <HeroSection />
            <BotanicalMarquee />
            <CollectionSection />
            <AnatomySection />
            <BespokeSection />
            <PetalWaterfallSection />
            <GrandFinaleSection />
          </main>
          <Footer />
        </div>
      </AtelierProvider>
    </SmoothScrollProvider>
  );
}
