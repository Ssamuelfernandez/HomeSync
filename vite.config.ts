/// <reference types="vitest/config" />
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import { VitePWA } from 'vite-plugin-pwa'

// Ruta desde la que se sirve la app. En Firebase Hosting es la raíz; la demo de GitHub Pages
// se compila con BASE_PATH=/<repositorio>/ (ver .github/workflows/demo-pages.yml).
const base = process.env.BASE_PATH ?? '/'

// https://vite.dev/config/
export default defineConfig({
  base,
  plugins: [
    react(),
    tailwindcss(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['favicon.svg', 'apple-touch-icon.png'],
      manifest: {
        name: 'HomeSync',
        short_name: 'HomeSync',
        description: 'Tareas, agenda, menú, compra y notas de casa.',
        lang: 'es',
        start_url: base,
        scope: base,
        display: 'standalone',
        background_color: '#F4EFE8',
        theme_color: '#F4EFE8',
        icons: [
          { src: 'icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'icon-512.png', sizes: '512x512', type: 'image/png' },
          { src: 'icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      workbox: {
        navigateFallback: `${base}index.html`,
        // Firebase Auth usa /__/auth/* en Hosting; no debe servirse desde la caché.
        navigateFallbackDenylist: [/^\/__\//],
      },
    }),
  ],
  server: { host: true },
  build: {
    // Firestore pesa ~550 kB; se carga aparte y solo si hay Firebase configurado.
    chunkSizeWarningLimit: 700,
  },
  test: {
    include: ['src/**/*.test.ts', '.github/scripts/**/*.test.mjs'],
  },
})
