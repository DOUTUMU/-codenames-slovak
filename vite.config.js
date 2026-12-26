import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// A relative base lets the same build run on Vercel, GitHub Pages or any plain web host.
export default defineConfig({ base: './', plugins: [react()] })
