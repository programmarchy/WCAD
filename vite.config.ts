import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// base is relative so the built site can be served from any sub-path.
export default defineConfig({
  plugins: [react()],
  base: './',
  build: {
    outDir: 'dist',
    sourcemap: false,
    rollupOptions: {
      input: { main: 'index.html', questions: 'questions/index.html' },
      output: { manualChunks: { vendor: ['react', 'react-dom'], recharts: ['recharts'] } },
    },
  },
  test: { environment: 'node', include: ['src/**/*.test.ts'] },
})
