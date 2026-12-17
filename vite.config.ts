import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// Relative base so the build works on GitHub Pages under /<repo>/
export default defineConfig({
  base: './',
  plugins: [react()],
  // Unit tests only; e2e/ runs in real browsers with Playwright
  test: { environment: 'node', include: ['src/**/*.test.ts', 'tests/**/*.test.ts'] },
} as never)
