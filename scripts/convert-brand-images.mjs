import sharp from "sharp";
import { readdir, stat, unlink } from "node:fs/promises";
import path from "node:path";

const publicDir = path.resolve("public");
const rasterPattern = /\.(jpe?g|png)$/i;
const skipPattern = /^c__|^shunlink-connect-instantly-hd previous/i;

async function walk(dir) {
  const entries = await readdir(dir, { withFileTypes: true });
  const files = [];

  for (const entry of entries) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      files.push(...await walk(fullPath));
      continue;
    }
    if (!rasterPattern.test(entry.name) || skipPattern.test(entry.name)) continue;
    files.push(fullPath);
  }

  return files;
}

function formatKb(bytes) {
  return `${Math.round(bytes / 1024)}KB`;
}

let converted = 0;
let savedBytes = 0;

for (const input of await walk(publicDir)) {
  const output = input.replace(rasterPattern, ".webp");
  const before = (await stat(input)).size;

  const image = sharp(input, { failOn: "none" });
  const metadata = await image.metadata();
  const maxWidth = metadata.width && metadata.width > 1920 ? 1920 : undefined;

  await image
    .resize({ width: maxWidth, withoutEnlargement: true })
    .webp({ quality: 82, effort: 4 })
    .toFile(output);

  const after = (await stat(output)).size;
  savedBytes += Math.max(0, before - after);
  converted += 1;

  console.log(
    `${path.relative(publicDir, input)} -> ${path.relative(publicDir, output)} (${formatKb(before)} -> ${formatKb(after)})`,
  );

  await unlink(input);
}

console.log(`\nConverted ${converted} images, saved ~${formatKb(savedBytes)} total.`);
