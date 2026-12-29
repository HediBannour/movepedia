import { defineConfig } from 'vitest/config'

// Some tests build 200 programmes or read 2,000 pages: on a busy machine they need more than the 5 seconds of vitest.
export default defineConfig({ test: { include: ['packages/*/test/**/*.test.ts', 'apps/*/test/**/*.test.ts'], testTimeout: 60_000, hookTimeout: 60_000 } })
