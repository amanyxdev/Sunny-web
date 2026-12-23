import { createRequire } from 'node:module'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

const require = createRequire(import.meta.url)
let hasThree = true
try { require.resolve('three') } catch { hasThree = false }

// Allow a preview to build before the new dependency has been installed.
// A normal npm install bundles Three.js locally in the lazy renderer chunk.
const threePreview = {
  name: 'three-preview-fallback',
  enforce: 'pre',
  resolveId(id) {
    if (hasThree || (id !== 'three' && !id.startsWith('three/addons/'))) return
    const path = id === 'three' ? '' : id.replace('three/addons/', '/examples/jsm/')
    return { id: `https://esm.sh/three@0.180.0${path}`, external: true }
  },
}

export default defineConfig({
  plugins: [threePreview, react()],
  base: process.env.VITE_BASE_PATH || '/',
})
