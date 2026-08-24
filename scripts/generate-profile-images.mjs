#!/usr/bin/env node
/**
 * Generate web-optimized profile crops from a single source photograph.
 *
 * The crops are geometric only: extract a region, downscale, re-encode. No
 * retouching, warping, background replacement, or generative fill is applied,
 * so the subject and background are exactly those of the source file.
 *
 *   node scripts/generate-profile-images.mjs [source] [--flags]
 *
 * Defaults are tuned for a centered, full-length standing conference portrait
 * in roughly 3:4 (phone) orientation. Override them if the framing differs.
 */

import { mkdir, writeFile } from "node:fs/promises";
import { existsSync } from "node:fs";
import path from "node:path";
import process from "node:process";
import sharp from "sharp";

const OUT_DIR = path.join("public", "images", "profile");
const MANIFEST = path.join("src", "lib", "profile-manifest.json");
const DEFAULT_SOURCE = path.join("assets", "source", "IMG_6791.JPG");
const BASENAME = "ashok-mora";

const defaults = {
  /** Horizontal center of the subject, as a fraction of source width. */
  centerX: 0.52,
  /** Top of the subject's head, as a fraction of source height. */
  headTop: 0.03,
  /** Headroom kept above the head, as a fraction of the crop height. */
  headroom: 0.05,
  /** 4:5 crop height as a fraction of source height (face + upper body). */
  portraitCoverage: 0.6,
  /** 1:1 crop height as a fraction of source height (head + shoulders). */
  squareCoverage: 0.42,
  webpQuality: 82,
  avifQuality: 60,
};

const targets = [
  { name: "portrait", aspect: 4 / 5, widths: [1200, 800, 400] },
  { name: "square", aspect: 1, widths: [1000, 500, 250] },
];

function parseArgs(argv) {
  const positional = [];
  const flags = {};
  for (const arg of argv) {
    if (arg.startsWith("--")) {
      const [key, value] = arg.slice(2).split("=");
      const camel = key.replace(/-([a-z])/g, (_, c) => c.toUpperCase());
      flags[camel] = value === undefined ? true : Number(value);
    } else {
      positional.push(arg);
    }
  }
  return { source: positional[0] ?? DEFAULT_SOURCE, options: { ...defaults, ...flags } };
}

/**
 * Compute an integer crop rectangle for the requested aspect ratio, anchored
 * on the subject horizontally and just above the head vertically, then clamped
 * into the source bounds.
 */
function cropBox({ width, height }, aspect, coverage, options) {
  let cropHeight = Math.round(height * coverage);
  let cropWidth = Math.round(cropHeight * aspect);

  if (cropWidth > width) {
    cropWidth = width;
    cropHeight = Math.round(cropWidth / aspect);
  }
  if (cropHeight > height) {
    cropHeight = height;
    cropWidth = Math.round(cropHeight * aspect);
  }

  const headTopPx = height * options.headTop;
  let top = Math.round(headTopPx - cropHeight * options.headroom);
  let left = Math.round(width * options.centerX - cropWidth / 2);

  top = Math.max(0, Math.min(top, height - cropHeight));
  left = Math.max(0, Math.min(left, width - cropWidth));

  return { left, top, width: cropWidth, height: cropHeight };
}

async function main() {
  const { source, options } = parseArgs(process.argv.slice(2));

  if (!existsSync(source)) {
    console.error(
      [
        "",
        `Source photograph not found: ${source}`,
        "",
        "Place the original file there (or pass a path as the first argument):",
        "",
        `  mkdir -p ${path.dirname(DEFAULT_SOURCE)}`,
        `  cp /path/to/IMG_6791.JPG ${DEFAULT_SOURCE}`,
        "  npm run images:profile",
        "",
        "Until then the site renders a monogram placeholder instead of a photo.",
        "",
      ].join("\n"),
    );
    process.exitCode = 1;
    return;
  }

  // Bake in EXIF orientation first so all geometry is in display space.
  const upright = await sharp(source).rotate().toBuffer();
  const meta = await sharp(upright).metadata();
  const dims = { width: meta.width ?? 0, height: meta.height ?? 0 };

  if (!dims.width || !dims.height) {
    throw new Error(`Could not read dimensions from ${source}`);
  }

  await mkdir(OUT_DIR, { recursive: true });
  console.log(`source: ${source} (${dims.width}x${dims.height})`);

  const manifest = {
    available: true,
    source: path.basename(source),
    generatedAt: new Date().toISOString(),
    note: "Geometric crops of the source photograph. No retouching or generative edits.",
    crop: options,
  };

  for (const target of targets) {
    const coverage =
      target.name === "portrait" ? options.portraitCoverage : options.squareCoverage;
    const box = cropBox(dims, target.aspect, coverage, options);
    const region = sharp(upright).extract(box);
    const variants = [];

    for (const width of target.widths) {
      const height = Math.round(width / target.aspect);
      for (const format of ["webp", "avif"]) {
        const file = `${BASENAME}-${target.name}-${width}.${format}`;
        const pipeline = sharp(await region.clone().toBuffer()).resize(width, height, {
          fit: "cover",
        });
        const encoded =
          format === "webp"
            ? pipeline.webp({ quality: options.webpQuality })
            : pipeline.avif({ quality: options.avifQuality, effort: 6 });
        const info = await encoded.toFile(path.join(OUT_DIR, file));
        variants.push({ src: `/images/profile/${file}`, width, height, format, bytes: info.size });
        console.log(`  ${file}  ${(info.size / 1024).toFixed(1)} kB`);
      }
    }

    const blur = await sharp(await region.clone().toBuffer())
      .resize(16)
      .webp({ quality: 40 })
      .toBuffer();

    const primary = variants.find(
      (v) => v.format === "webp" && v.width === Math.max(...target.widths),
    );

    manifest[target.name] = {
      src: primary.src,
      width: primary.width,
      height: primary.height,
      blurDataURL: `data:image/webp;base64,${blur.toString("base64")}`,
      crop: box,
      variants,
    };
  }

  await writeFile(MANIFEST, `${JSON.stringify(manifest, null, 2)}\n`);
  console.log(`\nwrote ${MANIFEST}`);
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
