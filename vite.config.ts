import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { VitePWA } from "vite-plugin-pwa";
import { fileURLToPath } from "node:url";

export default defineConfig({
  base: process.env.GITHUB_ACTIONS === "true" ? "/Ravand/" : "/",
  plugins: [
    react(),
    tailwindcss(),
    VitePWA({
      registerType: "autoUpdate",
      includeAssets: ["images/logo.png", "images/singleLogo.png", "images/pwa-192.png", "images/pwa-512.png"],
      manifest: {
        name: "روند | دستیار هوشمند کسب‌وکار",
        short_name: "روند",
        description: "مدیریت آفلاین‌محور کسب‌وکار",
        lang: "fa-IR",
        dir: "rtl",
        start_url: ".",
        scope: ".",
        display: "standalone",
        background_color: "#F2F5F7",
        theme_color: "#202B38",
        icons: [
          { src: "images/pwa-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
          { src: "images/pwa-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
        ],
      },
      workbox: {
        navigateFallback: "index.html",
        globPatterns: ["**/*.{js,css,html,ico,png,svg,woff2,ttf,webmanifest}"],
        runtimeCaching: [
          { urlPattern: ({ request }) => request.destination === "image" || request.destination === "font", handler: "CacheFirst", options: { cacheName: "ravand-static-assets", expiration: { maxEntries: 80, maxAgeSeconds: 60 * 60 * 24 * 30 } } },
        ],
      },
    }),
  ],
  resolve: { alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) } },
  server: { host: "0.0.0.0" },
  build: { target: "es2022", sourcemap: false },
});
