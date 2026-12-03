export interface ImageAssetMeta {
  path: string;
  width: number;
  height: number;
}

export interface FlowerAssetEntry {
  slug: "roses" | "peonies" | "sunflowers" | "lavender" | "lilies" | "tulips";
  name: string;
  bouquet: ImageAssetMeta;
  flower: ImageAssetMeta;
  petals: ImageAssetMeta[];
  petalPaths: string[];
  petalCount: number;
}

export type FlowerSlug = FlowerAssetEntry["slug"];

export const ASSETS_MANIFEST: FlowerAssetEntry[] = [
  {
    "slug": "roses",
    "name": "Red Roses",
    "bouquet": {
      "path": "/assets/bouquets/roses.webp",
      "width": 847,
      "height": 835
    },
    "flower": {
      "path": "/assets/flowers/roses.webp",
      "width": 418,
      "height": 831
    },
    "petals": [
      {
        "path": "/assets/petals/roses/petal-01.webp",
        "width": 249,
        "height": 230
      },
      {
        "path": "/assets/petals/roses/petal-02.webp",
        "width": 231,
        "height": 230
      },
      {
        "path": "/assets/petals/roses/petal-03.webp",
        "width": 237,
        "height": 238
      },
      {
        "path": "/assets/petals/roses/petal-04.webp",
        "width": 239,
        "height": 229
      },
      {
        "path": "/assets/petals/roses/petal-05.webp",
        "width": 228,
        "height": 224
      },
      {
        "path": "/assets/petals/roses/petal-06.webp",
        "width": 252,
        "height": 253
      },
      {
        "path": "/assets/petals/roses/petal-07.webp",
        "width": 224,
        "height": 243
      },
      {
        "path": "/assets/petals/roses/petal-08.webp",
        "width": 233,
        "height": 234
      },
      {
        "path": "/assets/petals/roses/petal-09.webp",
        "width": 239,
        "height": 259
      },
      {
        "path": "/assets/petals/roses/petal-10.webp",
        "width": 234,
        "height": 227
      },
      {
        "path": "/assets/petals/roses/petal-11.webp",
        "width": 258,
        "height": 247
      },
      {
        "path": "/assets/petals/roses/petal-12.webp",
        "width": 240,
        "height": 240
      }
    ],
    "petalPaths": [
      "/assets/petals/roses/petal-01.webp",
      "/assets/petals/roses/petal-02.webp",
      "/assets/petals/roses/petal-03.webp",
      "/assets/petals/roses/petal-04.webp",
      "/assets/petals/roses/petal-05.webp",
      "/assets/petals/roses/petal-06.webp",
      "/assets/petals/roses/petal-07.webp",
      "/assets/petals/roses/petal-08.webp",
      "/assets/petals/roses/petal-09.webp",
      "/assets/petals/roses/petal-10.webp",
      "/assets/petals/roses/petal-11.webp",
      "/assets/petals/roses/petal-12.webp"
    ],
    "petalCount": 12
  },
  {
    "slug": "peonies",
    "name": "Pink Peonies",
    "bouquet": {
      "path": "/assets/bouquets/peonies.webp",
      "width": 974,
      "height": 994
    },
    "flower": {
      "path": "/assets/flowers/peonies.webp",
      "width": 651,
      "height": 909
    },
    "petals": [
      {
        "path": "/assets/petals/peonies/petal-01.webp",
        "width": 200,
        "height": 199
      },
      {
        "path": "/assets/petals/peonies/petal-02.webp",
        "width": 170,
        "height": 216
      },
      {
        "path": "/assets/petals/peonies/petal-03.webp",
        "width": 182,
        "height": 220
      },
      {
        "path": "/assets/petals/peonies/petal-04.webp",
        "width": 204,
        "height": 200
      },
      {
        "path": "/assets/petals/peonies/petal-05.webp",
        "width": 210,
        "height": 191
      },
      {
        "path": "/assets/petals/peonies/petal-06.webp",
        "width": 191,
        "height": 207
      },
      {
        "path": "/assets/petals/peonies/petal-07.webp",
        "width": 185,
        "height": 203
      },
      {
        "path": "/assets/petals/peonies/petal-08.webp",
        "width": 181,
        "height": 215
      },
      {
        "path": "/assets/petals/peonies/petal-09.webp",
        "width": 187,
        "height": 193
      },
      {
        "path": "/assets/petals/peonies/petal-10.webp",
        "width": 180,
        "height": 208
      },
      {
        "path": "/assets/petals/peonies/petal-11.webp",
        "width": 185,
        "height": 214
      },
      {
        "path": "/assets/petals/peonies/petal-12.webp",
        "width": 167,
        "height": 213
      },
      {
        "path": "/assets/petals/peonies/petal-13.webp",
        "width": 177,
        "height": 207
      },
      {
        "path": "/assets/petals/peonies/petal-14.webp",
        "width": 177,
        "height": 212
      },
      {
        "path": "/assets/petals/peonies/petal-15.webp",
        "width": 173,
        "height": 207
      },
      {
        "path": "/assets/petals/peonies/petal-16.webp",
        "width": 181,
        "height": 209
      }
    ],
    "petalPaths": [
      "/assets/petals/peonies/petal-01.webp",
      "/assets/petals/peonies/petal-02.webp",
      "/assets/petals/peonies/petal-03.webp",
      "/assets/petals/peonies/petal-04.webp",
      "/assets/petals/peonies/petal-05.webp",
      "/assets/petals/peonies/petal-06.webp",
      "/assets/petals/peonies/petal-07.webp",
      "/assets/petals/peonies/petal-08.webp",
      "/assets/petals/peonies/petal-09.webp",
      "/assets/petals/peonies/petal-10.webp",
      "/assets/petals/peonies/petal-11.webp",
      "/assets/petals/peonies/petal-12.webp",
      "/assets/petals/peonies/petal-13.webp",
      "/assets/petals/peonies/petal-14.webp",
      "/assets/petals/peonies/petal-15.webp",
      "/assets/petals/peonies/petal-16.webp"
    ],
    "petalCount": 16
  },
  {
    "slug": "sunflowers",
    "name": "Sunflowers",
    "bouquet": {
      "path": "/assets/bouquets/sunflowers.webp",
      "width": 777,
      "height": 816
    },
    "flower": {
      "path": "/assets/flowers/sunflowers.webp",
      "width": 562,
      "height": 940
    },
    "petals": [
      {
        "path": "/assets/petals/sunflowers/petal-01.webp",
        "width": 219,
        "height": 178
      },
      {
        "path": "/assets/petals/sunflowers/petal-02.webp",
        "width": 186,
        "height": 208
      },
      {
        "path": "/assets/petals/sunflowers/petal-03.webp",
        "width": 105,
        "height": 258
      },
      {
        "path": "/assets/petals/sunflowers/petal-04.webp",
        "width": 207,
        "height": 201
      },
      {
        "path": "/assets/petals/sunflowers/petal-05.webp",
        "width": 213,
        "height": 191
      },
      {
        "path": "/assets/petals/sunflowers/petal-06.webp",
        "width": 277,
        "height": 107
      },
      {
        "path": "/assets/petals/sunflowers/petal-07.webp",
        "width": 214,
        "height": 192
      },
      {
        "path": "/assets/petals/sunflowers/petal-08.webp",
        "width": 217,
        "height": 192
      },
      {
        "path": "/assets/petals/sunflowers/petal-09.webp",
        "width": 277,
        "height": 103
      },
      {
        "path": "/assets/petals/sunflowers/petal-10.webp",
        "width": 188,
        "height": 200
      },
      {
        "path": "/assets/petals/sunflowers/petal-11.webp",
        "width": 219,
        "height": 195
      },
      {
        "path": "/assets/petals/sunflowers/petal-12.webp",
        "width": 279,
        "height": 99
      },
      {
        "path": "/assets/petals/sunflowers/petal-13.webp",
        "width": 210,
        "height": 202
      }
    ],
    "petalPaths": [
      "/assets/petals/sunflowers/petal-01.webp",
      "/assets/petals/sunflowers/petal-02.webp",
      "/assets/petals/sunflowers/petal-03.webp",
      "/assets/petals/sunflowers/petal-04.webp",
      "/assets/petals/sunflowers/petal-05.webp",
      "/assets/petals/sunflowers/petal-06.webp",
      "/assets/petals/sunflowers/petal-07.webp",
      "/assets/petals/sunflowers/petal-08.webp",
      "/assets/petals/sunflowers/petal-09.webp",
      "/assets/petals/sunflowers/petal-10.webp",
      "/assets/petals/sunflowers/petal-11.webp",
      "/assets/petals/sunflowers/petal-12.webp",
      "/assets/petals/sunflowers/petal-13.webp"
    ],
    "petalCount": 13
  },
  {
    "slug": "lavender",
    "name": "Lavender",
    "bouquet": {
      "path": "/assets/bouquets/lavender.webp",
      "width": 866,
      "height": 858
    },
    "flower": {
      "path": "/assets/flowers/lavender.webp",
      "width": 168,
      "height": 911
    },
    "petals": [
      {
        "path": "/assets/petals/lavender/petal-01.webp",
        "width": 88,
        "height": 126
      },
      {
        "path": "/assets/petals/lavender/petal-02.webp",
        "width": 183,
        "height": 160
      },
      {
        "path": "/assets/petals/lavender/petal-03.webp",
        "width": 54,
        "height": 133
      },
      {
        "path": "/assets/petals/lavender/petal-04.webp",
        "width": 89,
        "height": 133
      },
      {
        "path": "/assets/petals/lavender/petal-05.webp",
        "width": 182,
        "height": 173
      },
      {
        "path": "/assets/petals/lavender/petal-06.webp",
        "width": 90,
        "height": 136
      },
      {
        "path": "/assets/petals/lavender/petal-07.webp",
        "width": 89,
        "height": 132
      },
      {
        "path": "/assets/petals/lavender/petal-08.webp",
        "width": 151,
        "height": 184
      },
      {
        "path": "/assets/petals/lavender/petal-09.webp",
        "width": 55,
        "height": 142
      },
      {
        "path": "/assets/petals/lavender/petal-10.webp",
        "width": 162,
        "height": 134
      },
      {
        "path": "/assets/petals/lavender/petal-11.webp",
        "width": 171,
        "height": 182
      },
      {
        "path": "/assets/petals/lavender/petal-12.webp",
        "width": 93,
        "height": 131
      },
      {
        "path": "/assets/petals/lavender/petal-13.webp",
        "width": 150,
        "height": 137
      },
      {
        "path": "/assets/petals/lavender/petal-14.webp",
        "width": 90,
        "height": 129
      },
      {
        "path": "/assets/petals/lavender/petal-15.webp",
        "width": 167,
        "height": 141
      },
      {
        "path": "/assets/petals/lavender/petal-16.webp",
        "width": 128,
        "height": 134
      }
    ],
    "petalPaths": [
      "/assets/petals/lavender/petal-01.webp",
      "/assets/petals/lavender/petal-02.webp",
      "/assets/petals/lavender/petal-03.webp",
      "/assets/petals/lavender/petal-04.webp",
      "/assets/petals/lavender/petal-05.webp",
      "/assets/petals/lavender/petal-06.webp",
      "/assets/petals/lavender/petal-07.webp",
      "/assets/petals/lavender/petal-08.webp",
      "/assets/petals/lavender/petal-09.webp",
      "/assets/petals/lavender/petal-10.webp",
      "/assets/petals/lavender/petal-11.webp",
      "/assets/petals/lavender/petal-12.webp",
      "/assets/petals/lavender/petal-13.webp",
      "/assets/petals/lavender/petal-14.webp",
      "/assets/petals/lavender/petal-15.webp",
      "/assets/petals/lavender/petal-16.webp"
    ],
    "petalCount": 16
  },
  {
    "slug": "lilies",
    "name": "White Lilies",
    "bouquet": {
      "path": "/assets/bouquets/lilies.webp",
      "width": 868,
      "height": 919
    },
    "flower": {
      "path": "/assets/flowers/lilies.webp",
      "width": 490,
      "height": 919
    },
    "petals": [
      {
        "path": "/assets/petals/lilies/petal-01.webp",
        "width": 174,
        "height": 189
      },
      {
        "path": "/assets/petals/lilies/petal-02.webp",
        "width": 97,
        "height": 220
      },
      {
        "path": "/assets/petals/lilies/petal-03.webp",
        "width": 185,
        "height": 187
      },
      {
        "path": "/assets/petals/lilies/petal-04.webp",
        "width": 167,
        "height": 197
      },
      {
        "path": "/assets/petals/lilies/petal-05.webp",
        "width": 172,
        "height": 191
      },
      {
        "path": "/assets/petals/lilies/petal-06.webp",
        "width": 174,
        "height": 181
      },
      {
        "path": "/assets/petals/lilies/petal-07.webp",
        "width": 167,
        "height": 190
      },
      {
        "path": "/assets/petals/lilies/petal-08.webp",
        "width": 116,
        "height": 232
      },
      {
        "path": "/assets/petals/lilies/petal-09.webp",
        "width": 107,
        "height": 231
      },
      {
        "path": "/assets/petals/lilies/petal-10.webp",
        "width": 134,
        "height": 201
      },
      {
        "path": "/assets/petals/lilies/petal-11.webp",
        "width": 135,
        "height": 206
      },
      {
        "path": "/assets/petals/lilies/petal-12.webp",
        "width": 174,
        "height": 192
      },
      {
        "path": "/assets/petals/lilies/petal-13.webp",
        "width": 176,
        "height": 188
      },
      {
        "path": "/assets/petals/lilies/petal-14.webp",
        "width": 120,
        "height": 227
      },
      {
        "path": "/assets/petals/lilies/petal-15.webp",
        "width": 172,
        "height": 197
      },
      {
        "path": "/assets/petals/lilies/petal-16.webp",
        "width": 125,
        "height": 213
      }
    ],
    "petalPaths": [
      "/assets/petals/lilies/petal-01.webp",
      "/assets/petals/lilies/petal-02.webp",
      "/assets/petals/lilies/petal-03.webp",
      "/assets/petals/lilies/petal-04.webp",
      "/assets/petals/lilies/petal-05.webp",
      "/assets/petals/lilies/petal-06.webp",
      "/assets/petals/lilies/petal-07.webp",
      "/assets/petals/lilies/petal-08.webp",
      "/assets/petals/lilies/petal-09.webp",
      "/assets/petals/lilies/petal-10.webp",
      "/assets/petals/lilies/petal-11.webp",
      "/assets/petals/lilies/petal-12.webp",
      "/assets/petals/lilies/petal-13.webp",
      "/assets/petals/lilies/petal-14.webp",
      "/assets/petals/lilies/petal-15.webp",
      "/assets/petals/lilies/petal-16.webp"
    ],
    "petalCount": 16
  },
  {
    "slug": "tulips",
    "name": "Coral Tulips",
    "bouquet": {
      "path": "/assets/bouquets/tulips.webp",
      "width": 882,
      "height": 801
    },
    "flower": {
      "path": "/assets/flowers/tulips.webp",
      "width": 338,
      "height": 942
    },
    "petals": [
      {
        "path": "/assets/petals/tulips/petal-01.webp",
        "width": 164,
        "height": 218
      },
      {
        "path": "/assets/petals/tulips/petal-02.webp",
        "width": 170,
        "height": 221
      },
      {
        "path": "/assets/petals/tulips/petal-03.webp",
        "width": 166,
        "height": 220
      },
      {
        "path": "/assets/petals/tulips/petal-04.webp",
        "width": 186,
        "height": 200
      },
      {
        "path": "/assets/petals/tulips/petal-05.webp",
        "width": 175,
        "height": 220
      },
      {
        "path": "/assets/petals/tulips/petal-06.webp",
        "width": 176,
        "height": 210
      },
      {
        "path": "/assets/petals/tulips/petal-07.webp",
        "width": 166,
        "height": 219
      },
      {
        "path": "/assets/petals/tulips/petal-08.webp",
        "width": 169,
        "height": 219
      },
      {
        "path": "/assets/petals/tulips/petal-09.webp",
        "width": 166,
        "height": 223
      },
      {
        "path": "/assets/petals/tulips/petal-10.webp",
        "width": 168,
        "height": 224
      },
      {
        "path": "/assets/petals/tulips/petal-11.webp",
        "width": 188,
        "height": 205
      },
      {
        "path": "/assets/petals/tulips/petal-12.webp",
        "width": 167,
        "height": 222
      },
      {
        "path": "/assets/petals/tulips/petal-13.webp",
        "width": 175,
        "height": 223
      },
      {
        "path": "/assets/petals/tulips/petal-14.webp",
        "width": 171,
        "height": 215
      },
      {
        "path": "/assets/petals/tulips/petal-15.webp",
        "width": 170,
        "height": 219
      },
      {
        "path": "/assets/petals/tulips/petal-16.webp",
        "width": 174,
        "height": 225
      }
    ],
    "petalPaths": [
      "/assets/petals/tulips/petal-01.webp",
      "/assets/petals/tulips/petal-02.webp",
      "/assets/petals/tulips/petal-03.webp",
      "/assets/petals/tulips/petal-04.webp",
      "/assets/petals/tulips/petal-05.webp",
      "/assets/petals/tulips/petal-06.webp",
      "/assets/petals/tulips/petal-07.webp",
      "/assets/petals/tulips/petal-08.webp",
      "/assets/petals/tulips/petal-09.webp",
      "/assets/petals/tulips/petal-10.webp",
      "/assets/petals/tulips/petal-11.webp",
      "/assets/petals/tulips/petal-12.webp",
      "/assets/petals/tulips/petal-13.webp",
      "/assets/petals/tulips/petal-14.webp",
      "/assets/petals/tulips/petal-15.webp",
      "/assets/petals/tulips/petal-16.webp"
    ],
    "petalCount": 16
  }
] as FlowerAssetEntry[];

export const ASSETS_BY_SLUG: Record<FlowerSlug, FlowerAssetEntry> = ASSETS_MANIFEST.reduce(
  (acc, item) => {
    acc[item.slug] = item;
    return acc;
  },
  {} as Record<FlowerSlug, FlowerAssetEntry>,
);
