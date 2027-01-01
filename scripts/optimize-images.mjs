import fs from "fs";
import path from "path";
import sharp from "sharp";

const ROOT = process.cwd();
const SRC_IMG = path.join(ROOT, "assets", "img");
const SRC_VIDEOS = path.join(ROOT, "assets", "videos");
const OUT_OPT = path.join(ROOT, "public", "optimized");
const OUT_ASSETS_VIDEOS = path.join(ROOT, "public", "assets", "videos");
const MANIFEST_PATH = path.join(ROOT, "src", "data", "generated-media.json");

const SIZES = [512, 1024, 1920];
const GALLERY_FOLDERS = ["casamento", "retrato", "intervencao", "redbull", "meskla"];

function ensureDir(dir) {
  fs.mkdirSync(dir, { recursive: true });
}

function getUniquePhotos(dir) {
  if (!fs.existsSync(dir)) return [];
  const files = fs.readdirSync(dir);
  const byBase = new Map();
  for (const file of files) {
    const ext = path.extname(file).toLowerCase();
    if (![".jpg", ".jpeg", ".png", ".webp"].includes(ext)) continue;
    const base = path.basename(file, path.extname(file));
    // Prefer original .jpg/.png over .webp if both exist as source
    if (!byBase.has(base) || ext !== ".webp") {
      byBase.set(base, file);
    }
  }
  return Array.from(byBase.entries())
    .sort((a, b) => a[0].localeCompare(b[0], "pt-BR", { numeric: true }))
    .map(([base, file]) => ({ base, file, fullPath: path.join(dir, file) }));
}

async function processImage(srcPath, outBaseRel) {
  const meta = await sharp(srcPath).rotate().metadata();
  const width = meta.width || 1200;
  const height = meta.height || 1500;

  for (const size of SIZES) {
    const outFile = path.join(OUT_OPT, `${outBaseRel}-${size}.webp`);
    ensureDir(path.dirname(outFile));
    if (fs.existsSync(outFile)) {
      const srcStat = fs.statSync(srcPath);
      const outStat = fs.statSync(outFile);
      if (outStat.mtimeMs >= srcStat.mtimeMs) continue;
    }
    await sharp(srcPath)
      .rotate()
      .resize({ width: size, height: size, fit: "inside", withoutEnlargement: true })
      .webp({ quality: size === 512 ? 86 : size === 1024 ? 92 : 96 })
      .toFile(outFile);
  }

  return {
    aspect: Number((width / height).toFixed(4)),
    w512: `/optimized/${outBaseRel}-512.webp`,
    w1024: `/optimized/${outBaseRel}-1024.webp`,
    w1920: `/optimized/${outBaseRel}-1920.webp`,
  };
}

async function main() {
  ensureDir(OUT_OPT);
  ensureDir(path.dirname(MANIFEST_PATH));

  const manifest = {
    generatedAt: new Date().toISOString(),
    featured: {},
    galleries: {},
    posters: {},
  };

  // Featured images (capa, sobre)
  for (const [key, rel] of [
    ["capa", "capa-portfolio.jpg"],
    ["sobre", "sobre_giovanna.jpg"],
  ]) {
    const full = path.join(SRC_IMG, rel);
    if (fs.existsSync(full)) {
      manifest.featured[key] = await processImage(full, `featured/${key}`);
    }
  }

  // Gallery folders
  for (const folder of GALLERY_FOLDERS) {
    const items = getUniquePhotos(path.join(SRC_IMG, folder));
    manifest.galleries[folder] = [];
    for (let i = 0; i < items.length; i++) {
      const item = items[i];
      const slug = `${String(i + 1).padStart(2, "0")}`;
      const data = await processImage(item.fullPath, `${folder}/${slug}`);
      manifest.galleries[folder].push({
        id: `${folder}-${slug}`,
        sourceName: item.file,
        ...data,
      });
    }
  }

  // Video posters
  const postersDir = path.join(SRC_VIDEOS, "posters");
  if (fs.existsSync(postersDir)) {
    for (const file of fs.readdirSync(postersDir)) {
      if (!/\.(jpg|jpeg|png|webp)$/i.test(file)) continue;
      const base = path.basename(file, path.extname(file));
      manifest.posters[base] = await processImage(path.join(postersDir, file), `posters/${base}`);
    }
  }

  // Copy favicons to public/
  for (const fav of ["favicon.svg", "favicon.ico", "favicon.png"]) {
    const src = path.join(SRC_IMG, fav);
    if (fs.existsSync(src)) {
      fs.copyFileSync(src, path.join(ROOT, "public", fav));
    }
  }

  // Copy videos to public/assets/videos for Vite dev & dist serving (gitignored)
  if (fs.existsSync(SRC_VIDEOS)) {
    ensureDir(OUT_ASSETS_VIDEOS);
    for (const file of fs.readdirSync(SRC_VIDEOS)) {
      if (!file.endsWith(".mp4")) continue;
      const src = path.join(SRC_VIDEOS, file);
      const dst = path.join(OUT_ASSETS_VIDEOS, file);
      if (!fs.existsSync(dst) || fs.statSync(dst).size !== fs.statSync(src).size) {
        fs.copyFileSync(src, dst);
      }
    }
  }

  fs.writeFileSync(MANIFEST_PATH, JSON.stringify(manifest, null, 2));
  const counts = Object.fromEntries(
    Object.entries(manifest.galleries).map(([k, v]) => [k, v.length])
  );
  console.log("OPTIMIZE_OK:", JSON.stringify(counts));
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
