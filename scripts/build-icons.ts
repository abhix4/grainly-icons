/**
 * Pre-render Lucide outlines into compact dot masks for both SSR and the browser.
 * Run `npm run icons:build` to refresh the collection, or pass individual slugs.
 */
import { readdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { icons } from "lucide-react";
import sharp from "sharp";

const directory = path.join(__dirname, "..", "icons");
const grid = 24;
const samples = 12;
const width = grid * samples;

async function sampleIcon(name: keyof typeof icons) {
  const svg = renderToStaticMarkup(createElement(icons[name]));
  const alpha = await sharp(Buffer.from(svg), { density: 72 * samples })
    .ensureAlpha()
    .extractChannel("alpha")
    .raw()
    .toBuffer();

  // Quantize the area covered in each cell to four levels. Pack four cells
  // into one byte so a complete 24 x 24 mask takes 144 bytes.
  const mask = Buffer.alloc((grid * grid) / 4);
  for (let cell = 0; cell < grid * grid; cell++) {
    const start = (Math.floor(cell / grid) * width + (cell % grid)) * samples;
    let sum = 0;
    for (let y = 0; y < samples; y++) {
      for (let x = 0; x < samples; x++) {
        sum += alpha[start + y * width + x];
      }
    }
    const level = Math.round((3 * sum) / (255 * samples * samples));
    mask[cell >> 2] |= level << ((cell % 4) * 2);
  }
  return mask.toString("base64");
}

async function build() {
  const requested = process.argv.slice(2);
  const slugs = requested.length ? requested : (await readdir(directory))
    .filter((file) => file.endsWith(".tsx"))
    .map((file) => file.slice(0, -4));

  for (const slug of slugs) {
    const name = slug.split("-").map((word) => word[0]?.toUpperCase() + word.slice(1)).join("");
    if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug) || !Object.hasOwn(icons, name)) {
      throw new Error(`Unknown Lucide icon: ${slug}`);
    }
    const dots = await sampleIcon(name as keyof typeof icons);
    const source = `// Generated from Lucide's ${slug} by scripts/build-icons.ts.
import { PixelIcon, type IconProps } from "@/utils/pixel-icon";

const dots = "${dots}";

export default function ${name}(props: IconProps) {
  return <PixelIcon dots={dots} {...props} />;
}
`;
    await writeFile(path.join(directory, `${slug}.tsx`), source);
  }
  console.log(`Generated ${slugs.length} dotted icons.`);
}

build().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
