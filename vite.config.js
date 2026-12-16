import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// base must match the GitHub Pages project path (kunalrrv.github.io/pocketledger/)
export default defineConfig({
  base: '/pocketledger/',
  plugins: [react(), tailwindcss()],
})
