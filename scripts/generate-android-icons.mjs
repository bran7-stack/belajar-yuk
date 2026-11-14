import { mkdir } from "node:fs/promises";
import sharp from "sharp";

const res = "android/app/src/main/res";
const icon = "public/icon.svg";
const foreground = "scripts/icon-foreground.svg";
const cream = "#FFF9EE";

const legacySizes = {
  mdpi: 48,
  hdpi: 72,
  xhdpi: 96,
  xxhdpi: 144,
  xxxhdpi: 192,
};

const adaptiveSizes = {
  mdpi: 108,
  hdpi: 162,
  xhdpi: 216,
  xxhdpi: 324,
  xxxhdpi: 432,
};

const splashSizes = {
  mdpi: [320, 480],
  hdpi: [480, 720],
  xhdpi: [640, 960],
  xxhdpi: [960, 1440],
  xxxhdpi: [1280, 1920],
};

function circleMask(size) {
  return Buffer.from(
    `<svg width="${size}" height="${size}" viewBox="0 0 ${size} ${size}"><circle cx="${size / 2}" cy="${size / 2}" r="${size / 2}" fill="#fff"/></svg>`,
  );
}

async function splashImage(width, height) {
  const min = Math.min(width, height);
  const owlSize = Math.round(min * 0.34);
  const owl = await sharp(foreground).resize(owlSize, owlSize).png().toBuffer();
  const badge = Buffer.from(
    `<svg width="${width}" height="${height}" viewBox="0 0 ${width} ${height}"><circle cx="${width / 2}" cy="${height / 2}" r="${Math.round(min * 0.27)}" fill="#7C5CFC"/></svg>`,
  );

  return sharp({
    create: {
      width,
      height,
      channels: 4,
      background: cream,
    },
  })
    .composite([
      { input: badge, gravity: "center" },
      { input: owl, gravity: "center" },
    ])
    .png()
    .toBuffer();
}

for (const [density, size] of Object.entries(legacySizes)) {
  const dir = `${res}/mipmap-${density}`;
  await mkdir(dir, { recursive: true });
  await sharp(icon).resize(size, size, { fit: "cover" }).png().toFile(`${dir}/ic_launcher.png`);

  const base = await sharp(icon).resize(size, size, { fit: "cover" }).png().toBuffer();
  await sharp(base)
    .composite([{ input: circleMask(size), blend: "dest-in" }])
    .png()
    .toFile(`${dir}/ic_launcher_round.png`);
}

for (const [density, size] of Object.entries(adaptiveSizes)) {
  const dir = `${res}/mipmap-${density}`;
  await mkdir(dir, { recursive: true });
  const owlSize = Math.round(size * 0.62);
  const owl = await sharp(foreground).resize(owlSize, owlSize).png().toBuffer();
  await sharp({
    create: {
      width: size,
      height: size,
      channels: 4,
      background: { r: 0, g: 0, b: 0, alpha: 0 },
    },
  })
    .composite([{ input: owl, gravity: "center" }])
    .png()
    .toFile(`${dir}/ic_launcher_foreground.png`);
}

for (const [density, [width, height]] of Object.entries(splashSizes)) {
  const port = `${res}/drawable-port-${density}`;
  const land = `${res}/drawable-land-${density}`;
  await mkdir(port, { recursive: true });
  await mkdir(land, { recursive: true });

  await sharp(await splashImage(width, height)).png().toFile(`${port}/splash.png`);
  await sharp(await splashImage(height, width)).png().toFile(`${land}/splash.png`);
}

await mkdir(`${res}/drawable`, { recursive: true });
await sharp(await splashImage(480, 320)).png().toFile(`${res}/drawable/splash.png`);

console.log("Ikon Android & splash dibuat.");
