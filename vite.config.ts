/// <reference types="vitest/config" />
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import { VitePWA } from 'vite-plugin-pwa'

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['favicon.svg', 'apple-touch-icon.png'],
      manifest: {
        name: 'HomeSync',
        short_name: 'HomeSync',
        description: 'Organiza tu hogar: tareas, calendario, listas y menú.',
        lang: 'es',
        start_url: '/',
        display: 'standalone',
        background_color: '#F4EFE8',
        theme_color: '#F4EFE8',
        icons: [
          { src: 'icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'icon-512.png', sizes: '512x512', type: 'image/png' },
          { src: 'icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      workbox: {
        navigateFallback: '/index.html',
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
    include: ['src/**/*.test.ts'],
  },
})
