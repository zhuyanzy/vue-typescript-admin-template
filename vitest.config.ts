import { defineConfig } from 'vitest/config'
import Vue from '@vitejs/plugin-vue2'
import { resolve } from 'path'

export default defineConfig({
  plugins: [Vue()],
  resolve: {
    alias: {
      '@': resolve(__dirname, 'src')
    }
  },
  test: {
    globals: true,
    environment: 'jsdom',
    include: ['tests/unit/**/*.spec.ts'],
    exclude: ['node_modules'],
    coverage: {
      provider: 'c8',
      reporter: ['text', 'json', 'html'],
      include: [
        'src/utils/**/*.ts',
        'src/store/modules/**/*.ts',
        'src/components/**/*.vue'
      ]
    },
    setupFiles: ['./tests/unit/setup.ts']
  }
})
