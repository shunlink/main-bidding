import { readFile, writeFile, readdir } from "node:fs/promises";
import path from "node:path";

const appDir = path.resolve("app");
const extensions = new Set([".ts", ".tsx", ".css"]);

function toWebp(value) {
  return value.replace(/\.(jpe?g|png)$/i, ".webp");
}

function updateContent(content) {
  return content
    .replace(/(\/brand\/[^"'`\s)]+)\.(jpe?g|png)/gi, (_, base) => `${base}.webp`)
    .replace(/(\/og)\.png/gi, "/og.webp")
    .replace(/(\/shun-link-logo)\.png/gi, "/shun-link-logo.webp")
    .replace(/([\w-]+)\.(jpe?g|png)(?=["'`\],])/gi, (_, base) => `${base}.webp`);
}

async function walk(dir) {
  const entries = await readdir(dir, { withFileTypes: true });
  let updated = 0;

  for (const entry of entries) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      updated += await walk(fullPath);
      continue;
    }
    if (!extensions.has(path.extname(entry.name))) continue;

    const before = await readFile(fullPath, "utf8");
    const after = updateContent(before);
    if (after !== before) {
      await writeFile(fullPath, after, "utf8");
      console.log(path.relative(process.cwd(), fullPath));
      updated += 1;
    }
  }

  return updated;
}

const count = await walk(appDir);
console.log(`Updated ${count} files.`);
