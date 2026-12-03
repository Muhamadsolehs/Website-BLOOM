import { ASSETS_BY_SLUG, type FlowerAssetEntry, type FlowerSlug } from "./assets-manifest";

export interface FlowerUniverse extends FlowerAssetEntry {
  index: string;
  universeTitle: string;
  shortName: string;
  latinName: string;
  family: string;
  origin: string;
  season: string;
  stemCount: number;
  fragranceNotes: string;
  poeticLine: string;
  themeBg: string;
  themeBgDeep: string;
  themeAccent: string;
  themeGlow: string;
  anatomyNotes: {
    corolla: string;
    foliage: string;
    stem: string;
  };
}

const UNIVERSE_META: Record<FlowerSlug, Omit<FlowerUniverse, keyof FlowerAssetEntry>> = {
  roses: {
    index: "01",
    universeTitle: "Eternal Roses",
    shortName: "Roses",
    latinName: "Rosa × hybrida 'Velvet Crimson'",
    family: "Rosaceae",
    origin: "Andean Glasshouses",
    season: "Year-Round Atelier",
    stemCount: 24,
    fragranceNotes: "Damask Rose · Warm Clove · Cedarwood",
    poeticLine: "Velvet spirals steeped in twilight crimson—devotion spoken without a single word.",
    themeBg: "#590D22",
    themeBgDeep: "#390614",
    themeAccent: "#F7C5D0",
    themeGlow: "rgba(255, 166, 186, 0.24)",
    anatomyNotes: {
      corolla: "Dense imbricated petals shifting from carmine edges to a deep burgundy heart.",
      foliage: "Glossy dark emerald compound leaves framing the lower collar.",
      stem: "Sturdy woody-green cane stripped cleanly to honor architectural posture.",
    },
  },
  peonies: {
    index: "02",
    universeTitle: "Peony Dreams",
    shortName: "Peonies",
    latinName: "Paeonia lactiflora 'Sarah Bernhardt'",
    family: "Paeoniaceae",
    origin: "Loire Valley, France",
    season: "Late Spring Harvest",
    stemCount: 15,
    fragranceNotes: "Dewy Lychee · Magnolia · White Tea",
    poeticLine: "Silk clouds unfolding slowly at dawn, softening every corner of the room.",
    themeBg: "#B76E79",
    themeBgDeep: "#7E434D",
    themeAccent: "#FFF0F2",
    themeGlow: "rgba(255, 224, 230, 0.28)",
    anatomyNotes: {
      corolla: "Multi-tiered ruffled silk petals with luminous blush-to-rose gradients.",
      foliage: "Deeply lobed forest-green leaves giving crisp sculptural contrast.",
      stem: "Supple herbaceous stems cradling heavy, water-rich blooms.",
    },
  },
  sunflowers: {
    index: "03",
    universeTitle: "Golden Sunshine",
    shortName: "Sunflowers",
    latinName: "Helianthus annuus 'Solstice Gold'",
    family: "Asteraceae",
    origin: "Tuscan Hillsides",
    season: "High Summer",
    stemCount: 12,
    fragranceNotes: "Sun-Warmed Hay · Fig Leaf · Honey",
    poeticLine: "Radiant saffron crowns turning patiently toward light—warmth rendered in geometry.",
    themeBg: "#C98B19",
    themeBgDeep: "#8E5E0A",
    themeAccent: "#FFF5D6",
    themeGlow: "rgba(255, 238, 178, 0.30)",
    anatomyNotes: {
      corolla: "Saffron ray florets radiating around a velvety dark cocoa Fibonacci disc.",
      foliage: "Broad, velvety cordate leaves anchoring the upper third.",
      stem: "Thick fibrous upright stalk built to carry wide solar crowns.",
    },
  },
  lavender: {
    index: "04",
    universeTitle: "Lavender Whisper",
    shortName: "Lavender",
    latinName: "Lavandula angustifolia 'Provence Noir'",
    family: "Lamiaceae",
    origin: "Plateau de Valensole",
    season: "Midsummer Harvest",
    stemCount: 45,
    fragranceNotes: "Wild Camphor · Crushed Rosemary · Violet",
    poeticLine: "Slender violet spires gathered in quiet sheaves—calmness that lingers long after dusk.",
    themeBg: "#493267",
    themeBgDeep: "#2D1D44",
    themeAccent: "#E9DDFB",
    themeGlow: "rgba(218, 198, 250, 0.25)",
    anatomyNotes: {
      corolla: "Tiered terminal spikes of delicate bilabiate violet florets and calyces.",
      foliage: "Silvery-sage linear leaves rich in calming essential oils.",
      stem: "Slender architectural stems suited for weightless vertical rhythm.",
    },
  },
  lilies: {
    index: "05",
    universeTitle: "Ivory Elegance",
    shortName: "White Lilies",
    latinName: "Lilium orientalis 'Casablanca Pure'",
    family: "Liliaceae",
    origin: "North Holland Conservatories",
    season: "Year-Round Atelier",
    stemCount: 10,
    fragranceNotes: "Night Jasmine · Vanilla Pod · Rainwater",
    poeticLine: "Porcelain trumpets with emerald throats—sculptural stillness against deep conservatory moss.",
    themeBg: "#52634B",
    themeBgDeep: "#34412F",
    themeAccent: "#F4F6EE",
    themeGlow: "rgba(244, 246, 238, 0.26)",
    anatomyNotes: {
      corolla: "Six sweeping ivory tepals recurving from a luminous chartreuse throat.",
      foliage: "Glossy lance-shaped leaves spiraling cleanly up the vertical axis.",
      stem: "Architectural cylindrical cane bearing poised buds and open stars.",
    },
  },
  tulips: {
    index: "06",
    universeTitle: "Tulip Symphony",
    shortName: "Coral Tulips",
    latinName: "Tulipa gesneriana 'Coral Sunset'",
    family: "Liliaceae",
    origin: "Lisse Botanical Fields",
    season: "Winter – Early Spring",
    stemCount: 20,
    fragranceNotes: "Apricot Skin · Green Melon · Morning Dew",
    poeticLine: "Living kinetic chalices that lean toward afternoon light in warm coral harmony.",
    themeBg: "#D85C55",
    themeBgDeep: "#9C3732",
    themeAccent: "#FFF0EC",
    themeGlow: "rgba(255, 221, 212, 0.28)",
    anatomyNotes: {
      corolla: "Six satin-smooth cup tepals glowing coral-apricot at every rim.",
      foliage: "Broad curving glaucous-green leaves sheathing the slender scape.",
      stem: "Supple phototropic stem that keeps dancing gracefully in water.",
    },
  },
};

export const FLOWER_UNIVERSES: FlowerUniverse[] = (
  ["roses", "peonies", "sunflowers", "lavender", "lilies", "tulips"] as FlowerSlug[]
).map((slug) => ({
  ...ASSETS_BY_SLUG[slug],
  ...UNIVERSE_META[slug],
}));

export const FLOWER_UNIVERSE_BY_SLUG: Record<FlowerSlug, FlowerUniverse> =
  FLOWER_UNIVERSES.reduce(
    (acc, item) => {
      acc[item.slug] = item;
      return acc;
    },
    {} as Record<FlowerSlug, FlowerUniverse>,
  );
