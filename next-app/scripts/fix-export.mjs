/**
 * Runs after `next build`. On Windows, Next.js 16.5 exports its page data as
 * `__next.quick/__PAGE__.txt`, but the browser asks for `__next.quick.__PAGE__.txt`,
 * and a page can then open empty. This gives the files the right names.
 * On Linux and macOS there is nothing to fix. Remove it once Next.js handles this.
 */
import { readdirSync, renameSync, rmSync } from "node:fs";
import { join, relative, sep } from "node:path";

const out = join(import.meta.dirname, "..", "out");
let fixed = 0;

for (const entry of readdirSync(out, { recursive: true, withFileTypes: true })) {
  if (!entry.isDirectory() || !entry.name.startsWith("__next.")) continue;
  const folder = join(entry.parentPath, entry.name);
  for (const file of readdirSync(folder, { recursive: true, withFileTypes: true })) {
    if (!file.isFile()) continue;
    const from = join(file.parentPath, file.name);
    renameSync(from, join(entry.parentPath, relative(entry.parentPath, from).split(sep).join(".")));
    fixed++;
  }
  rmSync(folder, { recursive: true });
}

if (fixed) console.log(`Renamed ${fixed} page data files.`);
