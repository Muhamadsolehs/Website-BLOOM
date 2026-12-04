export type WrapThemeId =
  | "ivory-gold"
  | "blush-burgundy"
  | "green-cream"
  | "midnight-champagne"
  | "lavender-silver"
  | "terracotta-linen"
  | "honey-amber"
  | "powder-azure"
  | "noir-rose"
  | "matcha-peony";

export interface WrapTheme {
  id: WrapThemeId;
  label: string;
  paperOuter: string;
  paperInner: string;
  paperFront: string;
  ribbon: string;
  ribbonAccent: string;
  tagBg: string;
  tagInk: string;
  swatchA: string;
  swatchB: string;
  stageBg: string;
  stageBgDeep: string;
  stageGlow: string;
}

export const WRAP_THEMES: WrapTheme[] = [
  {
    id: "ivory-gold",
    label: "Ivory / Gold",
    paperOuter: "#F3EDE0",
    paperInner: "#E4D9C2",
    paperFront: "#FAF6EC",
    ribbon: "#C59E52",
    ribbonAccent: "#9D7935",
    tagBg: "#FAF6EC",
    tagInk: "#2C2416",
    swatchA: "#F3EDE0",
    swatchB: "#C59E52",
    stageBg: "#3B3123",
    stageBgDeep: "#1B160F",
    stageGlow: "rgba(232, 200, 134, 0.24)",
  },
  {
    id: "blush-burgundy",
    label: "Blush / Burgundy",
    paperOuter: "#F2D7DC",
    paperInner: "#E1B8C0",
    paperFront: "#F9E9EC",
    ribbon: "#6B122A",
    ribbonAccent: "#48091A",
    tagBg: "#FFF6F7",
    tagInk: "#48091A",
    swatchA: "#F2D7DC",
    swatchB: "#6B122A",
    stageBg: "#5B1328",
    stageBgDeep: "#250610",
    stageGlow: "rgba(244, 178, 194, 0.25)",
  },
  {
    id: "green-cream",
    label: "Sage / Cream",
    paperOuter: "#52634B",
    paperInner: "#EFECE1",
    paperFront: "#607358",
    ribbon: "#EAE4D3",
    ribbonAccent: "#C8BFA8",
    tagBg: "#FAF7EE",
    tagInk: "#263122",
    swatchA: "#52634B",
    swatchB: "#EAE4D3",
    stageBg: "#2E3E29",
    stageBgDeep: "#141D12",
    stageGlow: "rgba(182, 209, 168, 0.24)",
  },
  {
    id: "midnight-champagne",
    label: "Midnight / Champagne",
    paperOuter: "#1D2A44",
    paperInner: "#D9CBB2",
    paperFront: "#263656",
    ribbon: "#E6D6B8",
    ribbonAccent: "#B7A27B",
    tagBg: "#FBF7EE",
    tagInk: "#1B253A",
    swatchA: "#1D2A44",
    swatchB: "#E6D6B8",
    stageBg: "#1A2640",
    stageBgDeep: "#0B111F",
    stageGlow: "rgba(218, 202, 170, 0.22)",
  },
  {
    id: "lavender-silver",
    label: "Lavender / Plum",
    paperOuter: "#D7CCF0",
    paperInner: "#EFEAF9",
    paperFront: "#E4DCF5",
    ribbon: "#593F7D",
    ribbonAccent: "#3E295B",
    tagBg: "#F7F4FC",
    tagInk: "#2E1F46",
    swatchA: "#D7CCF0",
    swatchB: "#593F7D",
    stageBg: "#493267",
    stageBgDeep: "#1F1430",
    stageGlow: "rgba(216, 198, 248, 0.26)",
  },
  {
    id: "terracotta-linen",
    label: "Terracotta / Linen",
    paperOuter: "#C5634B",
    paperInner: "#EFE6DB",
    paperFront: "#D4735B",
    ribbon: "#F2EAE0",
    ribbonAccent: "#CBBAA7",
    tagBg: "#FAF4EC",
    tagInk: "#4E2218",
    swatchA: "#C5634B",
    swatchB: "#F2EAE0",
    stageBg: "#6E3022",
    stageBgDeep: "#2E120C",
    stageGlow: "rgba(240, 170, 148, 0.24)",
  },
  {
    id: "honey-amber",
    label: "Honey / Espresso",
    paperOuter: "#E3B254",
    paperInner: "#F7EBD1",
    paperFront: "#ECC26E",
    ribbon: "#4B3017",
    ribbonAccent: "#2E1B0A",
    tagBg: "#FCF6E8",
    tagInk: "#3D2510",
    swatchA: "#E3B254",
    swatchB: "#4B3017",
    stageBg: "#6B4A14",
    stageBgDeep: "#2A1B05",
    stageGlow: "rgba(250, 214, 130, 0.26)",
  },
  {
    id: "powder-azure",
    label: "Sky / Cobalt",
    paperOuter: "#C6DBEE",
    paperInner: "#EFF5FB",
    paperFront: "#D7E6F4",
    ribbon: "#234672",
    ribbonAccent: "#162F4E",
    tagBg: "#F5F9FD",
    tagInk: "#173152",
    swatchA: "#C6DBEE",
    swatchB: "#234672",
    stageBg: "#213C5E",
    stageBgDeep: "#0E1C2E",
    stageGlow: "rgba(176, 212, 245, 0.24)",
  },
  {
    id: "noir-rose",
    label: "Noir / Rose Gold",
    paperOuter: "#2C292A",
    paperInner: "#E9D2CE",
    paperFront: "#3A3536",
    ribbon: "#D89A8E",
    ribbonAccent: "#AE7064",
    tagBg: "#FBF2F0",
    tagInk: "#2E2020",
    swatchA: "#2C292A",
    swatchB: "#D89A8E",
    stageBg: "#3B282A",
    stageBgDeep: "#161213",
    stageGlow: "rgba(224, 166, 156, 0.23)",
  },
  {
    id: "matcha-peony",
    label: "Matcha / Peony",
    paperOuter: "#A6B98D",
    paperInner: "#F3EFE5",
    paperFront: "#B5C79D",
    ribbon: "#B64A67",
    ribbonAccent: "#872E47",
    tagBg: "#FAF6F1",
    tagInk: "#353E2A",
    swatchA: "#A6B98D",
    swatchB: "#B64A67",
    stageBg: "#3D4B31",
    stageBgDeep: "#1A2214",
    stageGlow: "rgba(218, 174, 188, 0.25)",
  },
];

export const WRAP_THEME_BY_ID: Record<WrapThemeId, WrapTheme> = WRAP_THEMES.reduce(
  (acc, item) => {
    acc[item.id] = item;
    return acc;
  },
  {} as Record<WrapThemeId, WrapTheme>,
);

export interface StemSlot {
  angle: number;
  offsetX: number;
  offsetY: number;
  scale: number;
}

export const STEM_SLOTS: StemSlot[] = [
  { angle: 0, offsetX: 0, offsetY: -6, scale: 1 },
  { angle: -12, offsetX: -34, offsetY: 6, scale: 0.94 },
  { angle: 12, offsetX: 34, offsetY: 8, scale: 0.94 },
  { angle: -20, offsetX: -58, offsetY: 16, scale: 0.88 },
  { angle: 20, offsetX: 58, offsetY: 16, scale: 0.88 },
  { angle: -6, offsetX: -18, offsetY: -12, scale: 0.97 },
  { angle: 7, offsetX: 20, offsetY: -10, scale: 0.97 },
  { angle: -16, offsetX: -46, offsetY: 22, scale: 0.9 },
  { angle: 16, offsetX: 46, offsetY: 22, scale: 0.9 },
];
