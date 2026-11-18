// Keep browser, Apple and installed-app icons in sync with the landing brand.
const fs = require("fs");
const path = require("path");
const sharp = require("sharp");

const publicDir = path.join(__dirname, "../public");
const outputDir = path.join(publicDir, "icons");
const source = fs.readFileSync(path.join(publicDir, "icon.svg"));

async function generateIcons() {
  fs.mkdirSync(outputDir, { recursive: true });
  // Versioned URLs ensure browsers don't keep the old cached favicon.
  fs.writeFileSync(path.join(outputDir, "caretrack-v2.svg"), source);
  fs.writeFileSync(path.join(publicDir, "favicon.svg"), source);

  for (const size of [32, 72, 96, 128, 144, 152, 180, 192, 384, 512]) {
    const image = await sharp(source).resize(size, size).png().toBuffer();
    if ([32, 96, 180, 192, 512].includes(size)) {
      fs.writeFileSync(path.join(outputDir, `caretrack-v2-${size}.png`), image);
    }
    // Keep older URLs consistent for clients with a cached manifest.
    if ([72, 96, 128, 144, 152, 192, 384, 512].includes(size)) {
      fs.writeFileSync(path.join(outputDir, `icon-${size}x${size}.png`), image);
    }
  }

  // Maskable icons need an opaque background and content in the safe zone.
  const maskableSvg = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" fill="#2563eb"/><path d="M32 47S15 37 15 25.5C15 15 27 12 32 21c5-9 17-6 17 4.5C49 37 32 47 32 47Z" fill="#fff"/></svg>`);
  const maskable = await sharp(maskableSvg).resize(512, 512).png().toBuffer();
  fs.writeFileSync(path.join(outputDir, "caretrack-v2-maskable-512.png"), maskable);
  fs.writeFileSync(path.join(outputDir, "icon-maskable-512x512.png"), maskable);
}

generateIcons().catch(error => { console.error(error); process.exitCode = 1; });
