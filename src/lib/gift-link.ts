import type { FlowerSlug } from "@/data/assets-manifest";
import type { WrapThemeId } from "@/data/wrap-themes";

export interface GiftPayload {
  stems: FlowerSlug[];
  wrap: WrapThemeId;
  from: string;
  to: string;
  note?: string;
  customSlug?: string;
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

function base64UrlToBytes(str: string): Uint8Array {
  const padded =
    str.replace(/-/g, "+").replace(/_/g, "/") + "===".slice((str.length + 3) % 4);
  const binary = atob(padded);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

export function slugifyGiftSegment(value: string): string {
  return value
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 48);
}

export function buildDefaultGiftSlug(to: string, from: string): string {
  const toPart = slugifyGiftSegment(to);
  const fromPart = slugifyGiftSegment(from);
  if (toPart && fromPart) return `for-${toPart}-from-${fromPart}`;
  if (toPart) return `for-${toPart}`;
  if (fromPart) return `from-${fromPart}`;
  return "special-bouquet";
}

export function compressStemsParam(stems: FlowerSlug[]): string {
  const groups: { slug: FlowerSlug; count: number }[] = [];
  stems.slice(0, 9).forEach((slug) => {
    const last = groups[groups.length - 1];
    if (last && last.slug === slug) {
      last.count += 1;
    } else {
      groups.push({ slug, count: 1 });
    }
  });
  return groups
    .map((g) => (g.count > 1 ? `${g.slug}-${g.count}` : g.slug))
    .join(",");
}

export function parseStemsParam(raw: string | null): FlowerSlug[] {
  if (!raw) return [];
  const result: FlowerSlug[] = [];
  raw.split(",").forEach((token) => {
    const trimmed = token.trim().toLowerCase();
    if (!trimmed) return;
    const match = trimmed.match(/^([a-z]+)(?:-(\d+))?$/);
    if (!match) return;
    const slug = match[1] as FlowerSlug;
    if (!VALID_SLUGS.has(slug)) return;
    const count = Math.min(9, Math.max(1, Number(match[2] ?? "1")));
    for (let i = 0; i < count && result.length < 9; i++) {
      result.push(slug);
    }
  });
  return result;
}

function decodeLegacyPayload(encoded: string): GiftPayload {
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
      ? raw.s
          .filter((item): item is FlowerSlug => VALID_SLUGS.has(item as FlowerSlug))
          .slice(0, 9)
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

function capitalizeWords(slugPart: string): string {
  return slugPart
    .split("-")
    .filter(Boolean)
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(" ");
}

export function decodeGiftFromSearchParams(
  searchParams: { get: (key: string) => string | null },
  routeSlug?: string,
): GiftPayload {
  // 1. Backward compatibility for legacy ?g=<base64> links
  const legacyEncoded = searchParams.get("g");
  if (legacyEncoded) {
    return decodeLegacyPayload(legacyEncoded);
  }

  // 2. Parse readable custom query parameters
  const stems = parseStemsParam(searchParams.get("stems"));
  const rawWrap = searchParams.get("wrap");
  const wrap = VALID_WRAPS.has(rawWrap as WrapThemeId)
    ? (rawWrap as WrapThemeId)
    : DEFAULT_GIFT.wrap;

  let to = searchParams.get("to")?.trim().slice(0, 60) || "";
  let from = searchParams.get("from")?.trim().slice(0, 60) || "";

  // Fallback: extract names from readable route slug (e.g., for-aisyah-from-soleh)
  if (routeSlug) {
    const decodedSlug = decodeURIComponent(routeSlug).toLowerCase();
    const matchForFrom = decodedSlug.match(/^for-(.+?)-from-(.+)$/);
    const matchForOnly = decodedSlug.match(/^for-(.+)$/);
    if (matchForFrom) {
      if (!to) to = capitalizeWords(matchForFrom[1]);
      if (!from) from = capitalizeWords(matchForFrom[2]);
    } else if (matchForOnly && !to) {
      to = capitalizeWords(matchForOnly[1]);
    }
  }

  const note = searchParams.get("note")?.trim().slice(0, 260) || undefined;

  return {
    stems: stems.length > 0 ? stems : DEFAULT_GIFT.stems,
    wrap,
    from: from || DEFAULT_GIFT.from,
    to: to || DEFAULT_GIFT.to,
    note,
    customSlug: routeSlug,
  };
}

export function buildGiftPath(payload: GiftPayload): string {
  const cleanSlug =
    slugifyGiftSegment(payload.customSlug ?? "") ||
    buildDefaultGiftSlug(payload.to, payload.from);

  const params = new URLSearchParams();
  params.set("from", payload.from.trim().slice(0, 60));
  params.set("to", payload.to.trim().slice(0, 60));
  params.set("stems", compressStemsParam(payload.stems));
  params.set("wrap", payload.wrap);
  if (payload.note?.trim()) {
    params.set("note", payload.note.trim().slice(0, 240));
  }

  return `/gift/${cleanSlug}?${params.toString()}`;
}

export function buildShareGreeting(payload: GiftPayload, giftUrl: string): string {
  const lines = [
    `Hai ${payload.to}, ada buket bunga spesial dari ${payload.from} yang dirangkai khusus untukmu di bloom. 🌸`,
    ...(payload.note?.trim() ? ["", `"${payload.note.trim()}"`] : []),
    "",
    "Buka hadiah buketmu dan dengarkan alunan musik romantisnya di sini:",
    giftUrl,
  ];
  return lines.join("\n");
}

export function buildMailtoHref(
  payload: GiftPayload,
  giftUrl: string,
  recipientEmail?: string,
): string {
  const emailTarget = recipientEmail ? recipientEmail.trim() : "";
  const subject = `Buket bunga spesial untuk ${payload.to} dari ${payload.from} — bloom.`;
  const body = `${buildShareGreeting(payload, giftUrl)}\n\nWrapped with love.`;
  return `mailto:${encodeURIComponent(emailTarget)}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}
