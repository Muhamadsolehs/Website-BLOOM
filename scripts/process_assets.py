"""Process raw transparent flower assets into optimized WebP files and generate TS manifest."""

from __future__ import annotations

import json
from pathlib import Path
import cv2
import numpy as np
from PIL import Image

ROOT_DIR = Path(__file__).resolve().parent.parent
PUBLIC_ASSETS_DIR = ROOT_DIR / "public" / "assets"
MANIFEST_PATH = ROOT_DIR / "src" / "data" / "assets-manifest.ts"

WEBP_QUALITY = 88
WEBP_ALPHA_QUALITY = 100
PADDING_PX = 16
PETAL_PADDING_PX = 12
ALPHA_CUTOFF = 12
MIN_FLOWER_COMPONENT_AREA = 64
MIN_PETAL_COMPONENT_AREA = 400

FLOWERS = [
    {
        "slug": "roses",
        "name": "Red Roses",
        "bouquet_src": "raw-assets/bouquets/roses.png",
        "flower_src": "raw-assets/flowers/rose-stem.png",
        "petals_src": "raw-assets/petals/roses-sheet.png",
    },
    {
        "slug": "peonies",
        "name": "Pink Peonies",
        "bouquet_src": "raw-assets/bouquets/peonies.png",
        "flower_src": "raw-assets/flowers/peony-stem.png",
        "petals_src": "raw-assets/petals/peonies-sheet.png",
    },
    {
        "slug": "sunflowers",
        "name": "Sunflowers",
        "bouquet_src": "raw-assets/bouquets/sunflowers.png",
        "flower_src": "raw-assets/flowers/sunflower-stem.png",
        "petals_src": "raw-assets/petals/sunflowers-sheet.png",
    },
    {
        "slug": "lavender",
        "name": "Lavender",
        "bouquet_src": "raw-assets/bouquets/lavender.png",
        "flower_src": "raw-assets/flowers/lavender-stem.png",
        "petals_src": "raw-assets/petals/lavender-sheet.png",
    },
    {
        "slug": "lilies",
        "name": "White Lilies",
        "bouquet_src": "raw-assets/bouquets/lilies.png",
        "flower_src": "raw-assets/flowers/lily-stem.png",
        "petals_src": "raw-assets/petals/lilies-sheet.png",
    },
    {
        "slug": "tulips",
        "name": "Coral Tulips",
        "bouquet_src": "raw-assets/bouquets/tulips.png",
        "flower_src": "raw-assets/flowers/tulips-stem.png",
        "petals_src": "raw-assets/petals/tulips-sheet.png",
    },
]


def load_rgba(path: Path) -> np.ndarray:
    """Load an image as RGBA uint8 numpy array."""
    with Image.open(path) as im:
        return np.array(im.convert("RGBA"), dtype=np.uint8)


def clean_alpha_and_defringe(
    rgba: np.ndarray,
    alpha_cutoff: int = ALPHA_CUTOFF,
    min_component_area: int = MIN_FLOWER_COMPONENT_AREA,
) -> np.ndarray:
    """Remove low-alpha noise, tiny disconnected specks, and RGB edge halos."""
    out = rgba.copy()
    alpha = out[:, :, 3]
    alpha[alpha <= alpha_cutoff] = 0

    binary = (alpha > 0).astype(np.uint8)
    num_labels, labels, stats, _ = cv2.connectedComponentsWithStats(binary, connectivity=8)
    for label_id in range(1, num_labels):
        if stats[label_id, cv2.CC_STAT_AREA] < min_component_area:
            alpha[labels == label_id] = 0

    # Propagate interior solid RGB outward into semi-transparent fringe pixels to strip white/dark halos.
    rgb = out[:, :, :3].copy()
    known = alpha >= 200
    if np.any(known):
        for _ in range(6):
            known_f = known.astype(np.float32)
            weight = cv2.boxFilter(
                known_f, -1, (3, 3), normalize=False, borderType=cv2.BORDER_REPLICATE
            )
            sum_rgb = cv2.boxFilter(
                rgb.astype(np.float32) * known_f[:, :, None],
                -1,
                (3, 3),
                normalize=False,
                borderType=cv2.BORDER_REPLICATE,
            )
            fill = (~known) & (weight > 0)
            if not np.any(fill):
                break
            rgb[fill] = np.clip(sum_rgb[fill] / weight[fill, None], 0, 255).astype(np.uint8)
            known = known | fill

    rgb[alpha == 0] = 0
    out[:, :, :3] = rgb
    out[:, :, 3] = alpha
    return out


def trim_with_padding(rgba: np.ndarray, padding: int) -> np.ndarray:
    """Auto-trim transparent margins and add uniform transparent padding."""
    ys, xs = np.where(rgba[:, :, 3] > 0)
    if len(xs) == 0 or len(ys) == 0:
        raise ValueError("Image has no non-transparent pixels after cleanup.")

    x0, x1 = int(xs.min()), int(xs.max()) + 1
    y0, y1 = int(ys.min()), int(ys.max()) + 1
    cropped = rgba[y0:y1, x0:x1]
    h, w = cropped.shape[:2]

    canvas = np.zeros((h + padding * 2, w + padding * 2, 4), dtype=np.uint8)
    canvas[padding : padding + h, padding : padding + w] = cropped
    return canvas


def save_webp(rgba: np.ndarray, dest: Path) -> tuple[int, int]:
    """Save RGBA array to WebP with quality=88 and lossless alpha."""
    dest.parent.mkdir(parents=True, exist_ok=True)
    im = Image.fromarray(rgba, mode="RGBA")
    im.save(
        dest,
        format="WEBP",
        quality=WEBP_QUALITY,
        alpha_quality=WEBP_ALPHA_QUALITY,
        lossless=False,
        method=6,
    )
    return im.size


def sort_components_reading_order(
    items: list[tuple[int, int, int, int, int, float, float]],
    row_threshold: float = 110.0,
) -> list[tuple[int, int, int, int, int, float, float]]:
    """Sort components top-to-bottom in visual rows, then left-to-right."""
    if not items:
        return items
    by_y = sorted(items, key=lambda item: item[6])
    rows: list[list[tuple[int, int, int, int, int, float, float]]] = [[by_y[0]]]
    row_anchor_y = by_y[0][6]
    for item in by_y[1:]:
        if abs(item[6] - row_anchor_y) <= row_threshold:
            rows[-1].append(item)
        else:
            rows.append([item])
            row_anchor_y = item[6]
    ordered: list[tuple[int, int, int, int, int, float, float]] = []
    for row in rows:
        ordered.extend(sorted(row, key=lambda item: item[5]))
    return ordered


def extract_petals(
    petals_src: Path, slug: str
) -> list[dict[str, object]]:
    """Detect and export each individual petal from a petal sheet."""
    rgba = load_rgba(petals_src)
    cleaned = clean_alpha_and_defringe(
        rgba, alpha_cutoff=ALPHA_CUTOFF, min_component_area=MIN_PETAL_COMPONENT_AREA
    )
    binary = (cleaned[:, :, 3] > 0).astype(np.uint8)

    # Verify external contours and use pixel-exact connected components to isolate each petal.
    contours, _ = cv2.findContours(binary, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE)
    valid_contours = [c for c in contours if cv2.contourArea(c) >= MIN_PETAL_COMPONENT_AREA]

    num_labels, labels, stats, centroids = cv2.connectedComponentsWithStats(
        binary, connectivity=8
    )
    components: list[tuple[int, int, int, int, int, float, float]] = []
    for label_id in range(1, num_labels):
        area = int(stats[label_id, cv2.CC_STAT_AREA])
        if area < MIN_PETAL_COMPONENT_AREA:
            continue
        x = int(stats[label_id, cv2.CC_STAT_LEFT])
        y = int(stats[label_id, cv2.CC_STAT_TOP])
        w = int(stats[label_id, cv2.CC_STAT_WIDTH])
        h = int(stats[label_id, cv2.CC_STAT_HEIGHT])
        cx, cy = float(centroids[label_id][0]), float(centroids[label_id][1])
        components.append((label_id, x, y, w, h, cx, cy))

    if len(components) != len(valid_contours):
        print(
            f"[warn] {slug}: contours={len(valid_contours)} vs components={len(components)}"
        )

    ordered = sort_components_reading_order(components)
    petal_dir = PUBLIC_ASSETS_DIR / "petals" / slug
    if petal_dir.exists():
        for existing in petal_dir.glob("*.webp"):
            existing.unlink()

    exported: list[dict[str, object]] = []
    for idx, (label_id, x, y, w, h, _, _) in enumerate(ordered, start=1):
        sub_rgba = cleaned[y : y + h, x : x + w].copy()
        sub_mask = labels[y : y + h, x : x + w] == label_id
        sub_rgba[~sub_mask] = 0
        padded = trim_with_padding(sub_rgba, PETAL_PADDING_PX)
        out_name = f"petal-{idx:02d}.webp"
        out_path = petal_dir / out_name
        pw, ph = save_webp(padded, out_path)
        exported.append(
            {
                "path": f"/assets/petals/{slug}/{out_name}",
                "width": pw,
                "height": ph,
            }
        )
    return exported


def write_ts_manifest(entries: list[dict[str, object]]) -> None:
    """Write src/data/assets-manifest.ts with exact asset paths and dimensions."""
    MANIFEST_PATH.parent.mkdir(parents=True, exist_ok=True)
    payload = json.dumps(entries, indent=2)
    ts_content = f"""export interface ImageAssetMeta {{
  path: string;
  width: number;
  height: number;
}}

export interface FlowerAssetEntry {{
  slug: "roses" | "peonies" | "sunflowers" | "lavender" | "lilies" | "tulips";
  name: string;
  bouquet: ImageAssetMeta;
  flower: ImageAssetMeta;
  petals: ImageAssetMeta[];
  petalPaths: string[];
  petalCount: number;
}}

export type FlowerSlug = FlowerAssetEntry["slug"];

export const ASSETS_MANIFEST: FlowerAssetEntry[] = {payload} as FlowerAssetEntry[];

export const ASSETS_BY_SLUG: Record<FlowerSlug, FlowerAssetEntry> = ASSETS_MANIFEST.reduce(
  (acc, item) => {{
    acc[item.slug] = item;
    return acc;
  }},
  {{}} as Record<FlowerSlug, FlowerAssetEntry>,
);
"""
    MANIFEST_PATH.write_text(ts_content, encoding="utf-8")


def main() -> None:
    manifest_entries: list[dict[str, object]] = []

    for item in FLOWERS:
        slug = item["slug"]
        bouquet_rgba = trim_with_padding(
            clean_alpha_and_defringe(load_rgba(ROOT_DIR / item["bouquet_src"])),
            PADDING_PX,
        )
        bouquet_dest = PUBLIC_ASSETS_DIR / "bouquets" / f"{slug}.webp"
        bw, bh = save_webp(bouquet_rgba, bouquet_dest)

        flower_rgba = trim_with_padding(
            clean_alpha_and_defringe(load_rgba(ROOT_DIR / item["flower_src"])),
            PADDING_PX,
        )
        flower_dest = PUBLIC_ASSETS_DIR / "flowers" / f"{slug}.webp"
        fw, fh = save_webp(flower_rgba, flower_dest)

        petals = extract_petals(ROOT_DIR / item["petals_src"], slug)

        manifest_entries.append(
            {
                "slug": slug,
                "name": item["name"],
                "bouquet": {
                    "path": f"/assets/bouquets/{slug}.webp",
                    "width": bw,
                    "height": bh,
                },
                "flower": {
                    "path": f"/assets/flowers/{slug}.webp",
                    "width": fw,
                    "height": fh,
                },
                "petals": petals,
                "petalPaths": [p["path"] for p in petals],
                "petalCount": len(petals),
            }
        )

    write_ts_manifest(manifest_entries)

    print("Processed all 6 flower asset sets:")
    for entry in manifest_entries:
        b = entry["bouquet"]
        f = entry["flower"]
        print(
            f"- {entry['name']} ({entry['slug']}): "
            f"bouquet={b['path']} ({b['width']}x{b['height']}), "
            f"flower={f['path']} ({f['width']}x{f['height']}), "
            f"petals={entry['petalCount']}"
        )


if __name__ == "__main__":
    main()
