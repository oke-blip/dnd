/**
 * Copies reference images from _source-assets/ into public/assets/portraits/
 * with stable, descriptive filenames so the rest of the app references
 * predictable paths even if the source assets are deleted or renamed.
 */

import { copyFileSync, existsSync, mkdirSync, readdirSync } from "node:fs";
import { join, extname } from "node:path";

const SRC = "_source-assets";
const DST_PORTRAITS = join("public", "assets", "portraits");
const DST_BACKDROPS = join("public", "assets", "backdrops");

const MAPPING: Record<string, { name: string; dest: string }> = {
  "1.PNG": { name: "backdrop-tavern-01.png", dest: DST_BACKDROPS },
  "2.JPEG": { name: "portrait-stub-01.jpg", dest: DST_PORTRAITS },
  "3.PNG": { name: "backdrop-dungeon-01.png", dest: DST_BACKDROPS },
  "4.PNG": { name: "backdrop-castle-01.png", dest: DST_BACKDROPS },
  "hf_20260419_095318_8274676e-a5be-4e2b-b36a-03f2abe72c2b.PNG": {
    name: "portrait-stub-02.png",
    dest: DST_PORTRAITS,
  },
  "hf_20260502_073722_24daf9b9-fe09-40f1-aa89-02b7266154c3.jpeg": {
    name: "portrait-stub-03.jpg",
    dest: DST_PORTRAITS,
  },
  "hf_20260502_194743_d926942d-48a3-4f08-88e4-2b32076a0ea3 (1).png": {
    name: "portrait-stub-04.png",
    dest: DST_PORTRAITS,
  },
  "hf_20260503_141515_bab55f92-953a-4bc3-ac88-1aff4da465d0.png": {
    name: "backdrop-forest-01.png",
    dest: DST_BACKDROPS,
  },
  "hf_20260515_120751_698adcd9-8dbd-4d01-b92d-f84136015dbb.png": {
    name: "backdrop-misty-01.png",
    dest: DST_BACKDROPS,
  },
};

function ensureDir(dir: string) {
  if (!existsSync(dir)) {
    mkdirSync(dir, { recursive: true });
  }
}

function migrate() {
  if (!existsSync(SRC)) {
    console.warn(
      `[migrate-assets] Source folder '${SRC}' not found. Nothing to copy.`,
    );
    return;
  }

  ensureDir(DST_PORTRAITS);
  ensureDir(DST_BACKDROPS);

  const files = readdirSync(SRC);
  let migrated = 0;
  let skipped = 0;

  for (const file of files) {
    const mapping = MAPPING[file];
    if (!mapping) {
      const ext = extname(file).toLowerCase();
      if (ext === ".pdf") {
        skipped++;
        continue;
      }
      console.warn(`[migrate-assets] No mapping for ${file}, skipping.`);
      skipped++;
      continue;
    }
    const srcPath = join(SRC, file);
    const dstPath = join(mapping.dest, mapping.name);
    copyFileSync(srcPath, dstPath);
    console.log(`[migrate-assets] ${file} -> ${dstPath}`);
    migrated++;
  }

  console.log(
    `[migrate-assets] Done. Migrated ${migrated} file(s), skipped ${skipped}.`,
  );
}

migrate();
