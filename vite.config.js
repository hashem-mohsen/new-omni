import { fileURLToPath, URL } from 'node:url'
import react from '@vitejs/plugin-react'
import { defineConfig, loadEnv } from 'vite'
import postcssRTLCSS from 'postcss-rtlcss'

// Dev server env (.env / .env.local, all keys – not only VITE_*).
// The proxy below only exists on `npm run dev`, so the development mode is enough.
const devEnv = loadEnv('development', fileURLToPath(new URL('.', import.meta.url)), '')
const apiTarget = devEnv.API_PROXY_TARGET

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],

  server: {
    // The backend only accepts requests from its own origin (CORS), so in dev
    // the browser calls /api on localhost and Vite forwards it to the backend,
    // presenting the backend's own origin. /socket.io is the inbox's live
    // connection (shared/api/socketClient.js) – polling and WebSocket.
    // /media serves uploaded files (page covers…) from the backend.
    proxy: apiTarget
      ? {
          '/api': { target: apiTarget, changeOrigin: true, headers: { origin: apiTarget } },
          '/socket.io': { target: apiTarget, changeOrigin: true, ws: true, headers: { origin: apiTarget } },
          '/media': { target: apiTarget, changeOrigin: true },
        }
      : undefined,
  },

  resolve: {
    // "@" points to /src so imports stay short:
    // import Icon from '@/shared/components/Icon' instead of '../../../shared/...'
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },

  css: {
    // RTL support: for every direction-specific rule (margin-left, float, text-align…)
    // this plugin outputs an LTR version under [dir="ltr"] and a mirrored one under
    // [dir="rtl"]. So ONE css file serves both English and Arabic –
    // switching language only flips <html dir="...">.
    // The prefixes are wrapped in :where() so they add NO specificity –
    // otherwise Bootstrap rules (e.g. `ul { padding-left }`) would become
    // stronger than our own component classes.
    postcss: {
      plugins: [
        postcssRTLCSS({
          ltrPrefix: ':where([dir="ltr"])',
          rtlPrefix: ':where([dir="rtl"])',
        }),
      ],
    },

    preprocessorOptions: {
      scss: {
        // Bootstrap 5.3 still uses older Sass syntax (@import, global functions).
        // These options hide the warnings coming from Bootstrap itself,
        // so the terminal only shows warnings from OUR code.
        quietDeps: true,
        silenceDeprecations: ['import', 'global-builtin', 'color-functions', 'if-function'],
      },
    },
  },
})
