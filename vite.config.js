import { fileURLToPath, URL } from 'node:url'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import postcssRTLCSS from 'postcss-rtlcss'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],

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
