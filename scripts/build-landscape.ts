/** Render the library masthead at build time so it appears before hydration. */
import { join } from "node:path";
import sharp from "sharp";

// Hand-drawn profiles, from the far ridge to the near shore. Heights in %.
const ridges = [
  [33, 44, 38, 49, 55, 60, 59, 68, 71, 75, 74, 68, 72, 60, 61, 54, 43, 37, 49, 30, 26],
  [38, 46, 52, 59, 62, 67, 65, 71, 77, 80, 79, 74, 70, 69, 63, 58, 54, 61, 47, 42, 50],
  [56, 61, 56, 65, 71, 78, 76, 79, 82, 84, 86, 81, 78, 78, 70, 65, 68, 63, 55, 58, 48],
  [58, 67, 71, 78, 80, 83, 86, 88, 91, 93, 95, 94, 89, 85, 79, 80, 73, 69, 65, 65, 55],
  [67, 75, 80, 85, 90, 92, 96, 101, 107, 110, 110, 109, 107, 100, 97, 94, 92, 83, 79, 73, 66],
];
const bayer = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

async function render(dark: boolean, small: boolean) {
  const width = small ? 346 : 860;
  const height = small ? 112 : 138;
  const pixels = Buffer.alloc(width * height * 4);
  const colors = dark
    ? [0x10131b, 0x283454, 0x394f80, 0x5167a1, 0x2a4177, 0x17284c]
    : [0xffffff, 0xc1d4ff, 0x98b7fc, 0x608af3, 0x3866db, 0x1744af];

  let seed = 93814;
  const random = () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
  function dot(x: number, y: number, index: number) {
    if (x < 0 || x >= width || y < 0 || y >= height) return;
    pixels.writeUInt32BE(colors[index] * 256 + 255, 4 * (y * width + x));
  }

  function pine(x: number, base: number, size: number, ink: number) {
    for (let row = 0; row < size; row++) {
      const y = base - size + row;
      dot(x, y, ink);
      if (row > size * 0.92) continue;
      const spread = Math.floor(row * (0.12 + random() * 0.15));
      for (let branch = -spread; branch <= spread; branch++) {
        if (random() < 0.8) dot(x + branch, y + Math.floor(Math.abs(branch) * 0.64), ink);
      }
    }
  }

  ridges.forEach((points, layer) => {
    const noise = Array.from({ length: width + 3 }, () => random() - 0.5);
    function sample(x: number) {
      const i = Math.floor(x);
      return noise[i] + (noise[i + 1] - noise[i]) * (x - i);
    }
    for (let x = 0; x < width; x++) {
      const t = (x * (points.length - 1)) / width;
      const i = Math.floor(t);
      const slope = points[i + 1] - points[i];
      const ridge = points[i] + slope * (t - i);
      const jagged = 10 * sample(x / 16) + 5 * sample(x / 6) + 3 * sample(x / 2) + 2 * noise[x];
      const top = Math.floor((height * (ridge + jagged * (layer > 2 ? 0.42 : 0.78))) / 100);
      if (top > height) continue;
      // Offset the dithering along the slope to catch light on the rock faces.
      for (let y = top; y < height; y++) {
        const offset = y - top;
        const facet = sample((x + offset * 0.69) / 5);
        const light =
          0.58 +
          (slope > 0 ? -0.13 : 0.12) +
          facet * 0.65 +
          random() * 0.37 -
          Math.min(offset / 110, 0.28);
        const threshold = bayer[(x & 3) + (y & 3) * 4] / 16;
        dot(x, y, threshold < light ? layer + 1 : layer);
      }
      if (layer >= 2 && random() < 0.32) {
        const size = [0, 0, 4, 9, 22][layer] * (0.18 + random() ** 2);
        pine(x, top + 2, Math.ceil(size), layer + 1);
      }
    }
  });

  // Break up the near silhouette with groups of taller evergreens.
  for (const [x, base, h] of [
    [0.012, 0.76, 0.47],
    [0.028, 0.76, 0.34],
    [0.054, 0.82, 0.26],
    [0.112, 0.82, 0.32],
    [0.134, 0.84, 0.24],
    [0.907, 0.84, 0.27],
    [0.953, 0.78, 0.38],
    [0.971, 0.75, 0.5],
    [0.99, 0.79, 0.39],
  ]) {
    pine(Math.floor(width * x), Math.floor(base * height), Math.floor(h * height), 5);
  }
  const filename = "ridge" + (dark ? "-night" : "") + (small ? "-small" : "") + ".png";
  await sharp(pixels, { raw: { width, height, channels: 4 } })
    .png({ compressionLevel: 9 })
    .toFile(join("public", filename));
}
for (const dark of [false, true]) {
  for (const small of [false, true]) void render(dark, small);
}
