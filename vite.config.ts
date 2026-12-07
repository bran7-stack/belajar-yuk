import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { VitePWA } from "vite-plugin-pwa";

export default defineConfig(({ mode }) => {
  const isAndroid = mode === "android";

  return {
    base: "./",
    plugins: [
      react(),
      tailwindcss(),
      VitePWA({
        disable: isAndroid,
        registerType: "autoUpdate",
        injectRegister: "auto",
        includeAssets: ["favicon.svg", "icon.svg", "apple-touch-icon.png"],
        manifest: {
          name: "Belajar Yuk! - Petualangan Ajaib",
          short_name: "Belajar Yuk",
          description:
            "Belajar huruf, angka, warna, dan hewan untuk anak TK. Seru, ada suara, dan bisa dimainkan offline!",
          lang: "id",
          start_url: "./",
          scope: "./",
          display: "standalone",
          orientation: "any",
          background_color: "#FFF9EE",
          theme_color: "#7C5CFC",
          categories: ["education", "kids", "games"],
          icons: [
            { src: "pwa-192.png", sizes: "192x192", type: "image/png" },
            { src: "pwa-512.png", sizes: "512x512", type: "image/png" },
            {
              src: "pwa-maskable-512.png",
              sizes: "512x512",
              type: "image/png",
              purpose: "maskable",
            },
          ],
        },
        workbox: {
          globPatterns: ["**/*.{js,css,html,svg,png,woff2}"],
          cleanupOutdatedCaches: true,
          runtimeCaching: [
            {
              urlPattern: /\/audio\/.*\.mp3$/,
              handler: "CacheFirst",
              options: {
                cacheName: "belajar-yuk-audio",
                expiration: { maxEntries: 500, maxAgeSeconds: 60 * 60 * 24 * 365 },
              },
            },
          ],
        },
      }),
    ],
  };
});
