import { defineConfig } from 'vitest/config'

// Tests de reglas de Firestore: necesitan el emulador (npm run test:rules).
export default defineConfig({
  test: {
    include: ['tests/**/*.test.ts'],
    testTimeout: 15000,
    fileParallelism: false,
  },
})
