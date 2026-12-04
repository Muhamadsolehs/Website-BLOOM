export type WrapThemeId = "ivory-gold" | "blush-burgundy" | "green-cream";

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
  },
  {
    id: "green-cream",
    label: "Green / Cream",
    paperOuter: "#52634B",
    paperInner: "#EFECE1",
    paperFront: "#607358",
    ribbon: "#EAE4D3",
    ribbonAccent: "#C8BFA8",
    tagBg: "#FAF7EE",
    tagInk: "#263122",
    swatchA: "#52634B",
    swatchB: "#EAE4D3",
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
