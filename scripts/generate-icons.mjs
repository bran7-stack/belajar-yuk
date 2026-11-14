import sharp from "sharp";

const source = "public/icon.svg";

await Promise.all([
  sharp(source).resize(192, 192).png().toFile("public/pwa-192.png"),
  sharp(source).resize(512, 512).png().toFile("public/pwa-512.png"),
  sharp(source).resize(180, 180).png().toFile("public/apple-touch-icon.png"),
]);

const foreground = await sharp(source).resize(410, 410).png().toBuffer();
await sharp({
  create: {
    width: 512,
    height: 512,
    channels: 4,
    background: "#7C5CFC",
  },
})
  .composite([{ input: foreground, gravity: "center" }])
  .png()
  .toFile("public/pwa-maskable-512.png");

console.log("PWA icons generated: pwa-192, pwa-512, maskable-512, apple-touch-icon");
