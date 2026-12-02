/* eslint-disable no-undef, no-unexpected-multiline */
/**
 * Regenerate login background assets from a source photo (not UI mockups).
 * Run from repo:
 *   node bidding/scripts/optimize-login-background.mjs
 *   node bidding/scripts/optimize-login-background.mjs <source> [namePrefix]
 * Default source: branded ShunLink truck banner (same as client login).
 */
import sharp from "sharp";
import path from "node:path";
import { fileURLToPath } from "node:url";

const scriptDir = path.dirname(fileURLToPath(import.meta.url));
const outDir = path.resolve(scriptDir, "../public/auth");
const defaultSrc = path.resolve(scriptDir, "../public/client/10_banner_shunlink_truck.webp");
const src = process.argv[2] ? path.resolve(process.cwd(), process.argv[2]) : defaultSrc;
const namePrefix = process.argv[3] ?? "login-background";

const base = sharp(src).rotate().sharpen({ sigma: 0.6, m1: 0.5, m2: 0.35 });

const outputs = [
  [`${namePrefix}.webp`, 1920, "webp", { quality: 90, effort: 6, smartSubsample: true }],
  [`${namePrefix}-1920.webp`, 1920, "webp", { quality: 90, effort: 6, smartSubsample: true }],
  [`${namePrefix}-2560.webp`, 2560, "webp", { quality: 88, effort: 6 }],
  [`${namePrefix}.avif`, 1920, "avif", { quality: 62, effort: 6 }],
];

for (const [name, width, format, opts] of outputs) {
  await base
    .clone()
    .resize({ width, withoutEnlargement: false, kernel: sharp.kernel.lanczos3 })
    [format](opts)
    .toFile(path.join(outDir, name));
  console.log("Wrote", name);
}