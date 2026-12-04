import type { FlowerSlug } from "@/data/assets-manifest";
import type { WrapThemeId } from "@/data/wrap-themes";

export interface GiftPayload {
  stems: FlowerSlug[];
  wrap: WrapThemeId;
  from: string;
  to: string;
  note?: string;
}

const VALID_SLUGS = new Set<FlowerSlug>([
  "roses",
  "peonies",
  "sunflowers",
  "lavender",
  "lilies",
  "tulips",
]);

const VALID_WRAPS = new Set<WrapThemeId>([
  "ivory-gold",
  "blush-burgundy",
  "green-cream",
]);

const DEFAULT_GIFT: GiftPayload = {
  stems: ["roses", "peonies", "lilies"],
  wrap: "ivory-gold",
  from: "Someone Who Cares",
  to: "You",
  note: "May these blooms bring a quiet moment of warmth and light to your day.",
};

function bytesToBase64Url(bytes: Uint8Array): string {
  let binary = "";
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
}

function base64UrlToBytes(str: string): Uint8Array {
  const padded = str.replace(/-/g, "+").replace(/_/g, "/") + "===".slice((str.length + 3) % 4);
  const binary = atob(padded);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

export function encodeGiftPayload(payload: GiftPayload): string {
  const compact = {
    s: payload.stems.slice(0, 9),
    w: payload.wrap,
    f: payload.from.trim().slice(0, 60),
    t: payload.to.trim().slice(0, 60),
    ...(payload.note?.trim() ? { n: payload.note.trim().slice(0, 260) } : {}),
  };
  const json = JSON.stringify(compact);
  const bytes = new TextEncoder().encode(json);
  return bytesToBase64Url(bytes);
}

export function decodeGiftPayload(encoded: string | null): GiftPayload {
  if (!encoded) return DEFAULT_GIFT;
  try {
    const bytes = base64UrlToBytes(encoded);
    const json = new TextDecoder().decode(bytes);
    const raw = JSON.parse(json) as {
      s?: unknown;
      w?: unknown;
      f?: unknown;
      t?: unknown;
      n?: unknown;
    };

    const stems = Array.isArray(raw.s)
      ? raw.s.filter((item): item is FlowerSlug => VALID_SLUGS.has(item as FlowerSlug)).slice(0, 9)
      : [];

    const wrap = VALID_WRAPS.has(raw.w as WrapThemeId)
      ? (raw.w as WrapThemeId)
      : DEFAULT_GIFT.wrap;

    const from =
      typeof raw.f === "string" && raw.f.trim()
        ? raw.f.trim().slice(0, 60)
        : DEFAULT_GIFT.from;

    const to =
      typeof raw.t === "string" && raw.t.trim()
        ? raw.t.trim().slice(0, 60)
        : DEFAULT_GIFT.to;

    const note =
      typeof raw.n === "string" && raw.n.trim()
        ? raw.n.trim().slice(0, 260)
        : undefined;

    return {
      stems: stems.length > 0 ? stems : DEFAULT_GIFT.stems,
      wrap,
      from,
      to,
      note,
    };
  } catch {
    return DEFAULT_GIFT;
  }
}

export function buildGiftPath(payload: GiftPayload): string {
  return `/gift?g=${encodeGiftPayload(payload)}`;
}

export function buildMailtoHref(
  payload: GiftPayload,
  giftUrl: string,
  recipientEmail?: string,
): string {
  const emailTarget = recipientEmail ? recipientEmail.trim() : "";
  const subject = `A bespoke bloom. bouquet for ${payload.to}`;
  const lines = [
    `Dear ${payload.to},`,
    "",
    `${payload.from} has hand-tied a bespoke floral bouquet for you on bloom.`,
    ...(payload.note?.trim() ? ["", `"${payload.note.trim()}"`] : []),
    "",
    `Open your bouquet & romantic music experience here:`,
    giftUrl,
    "",
    "Wrapped with love.",
  ];
  const body = lines.join("\n");
  return `mailto:${encodeURIComponent(emailTarget)}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}
