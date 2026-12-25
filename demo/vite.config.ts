import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// The demo draws the sources, as an app's bundler draws the built package. Run it: npx vite demo
export default defineConfig({ plugins: [react()], define: { 'process.env': {} }, server: { port: 5195, strictPort: true } })
